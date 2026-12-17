<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\Reservation;
use App\Models\User;
use App\Models\Voiteur;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RentalWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::parse('2027-01-01 12:00:00', 'UTC'));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function vehicle(array $attributes = []): Voiteur
    {
        return Voiteur::create(array_merge([
            'name' => 'Clio 5', 'desc' => 'Une voiture de test', 'img' => 'fleet/test.png',
            'seats' => 5, 'brand' => 'Renault', 'gear' => 'auto', 'road' => 'oui',
            'engine' => 'diesel', 'price' => 300, 'status' => true,
        ], $attributes));
    }

    private function booking(Voiteur $vehicle, array $attributes = []): array
    {
        return array_merge([
            'vehicle_id' => $vehicle->id, 'starts_at' => '2027-01-03T10:00:00Z', 'ends_at' => '2027-01-05T11:00:00Z',
            'pickup_location' => 'Marrakech agence', 'return_location' => 'Marrakech aéroport',
            'driver_name' => 'Salma El Amrani', 'phone' => '+212 612345678', 'driver_age' => 28,
        ], $attributes);
    }

    public function test_guests_and_customers_cannot_manage_the_business()
    {
        $vehicle = $this->vehicle();
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
        $this->getJson('/api/listorder')->assertUnauthorized();
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create());
        foreach (['dashboard', 'vehicles', 'reservations', 'messages', 'customers'] as $path) {
            $this->getJson('/api/admin/'.$path)->assertForbidden();
        }
        $this->postJson('/api/addvoiteur', [])->assertForbidden();
        $this->deleteJson('/api/admin/vehicles/'.$vehicle->id)->assertForbidden();
    }

    public function test_registration_cannot_grant_admin_permissions()
    {
        $this->postJson('/api/register', [
            'name' => 'Salma', 'email' => 'salma@example.test', 'password' => 'test-password',
            'password_confirmation' => 'test-password', 'is_admin' => true,
        ])->assertCreated();
        $this->assertFalse(User::first()->is_admin);
    }

    public function test_booking_uses_server_prices_and_rounds_up_partial_days()
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $vehicle = $this->vehicle();
        $response = $this->postJson('/api/reservations', $this->booking($vehicle, ['total' => 1, 'status' => 'confirmed', 'user_id' => 999]));
        $response->assertCreated()->assertJsonPath('days', 3)->assertJsonPath('total', '900.00')
            ->assertJsonPath('daily_rate', '300.00')->assertJsonPath('status', 'pending')->assertJsonPath('user_id', $user->id);
        $vehicle->update(['price' => 500]);
        $this->assertEquals('900.00', Reservation::first()->total);
    }

    public function test_overlaps_are_rejected_but_back_to_back_bookings_are_allowed()
    {
        Sanctum::actingAs(User::factory()->create());
        $vehicle = $this->vehicle();
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated();
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertUnprocessable()->assertJsonValidationErrors('starts_at');
        $this->postJson('/api/reservations', $this->booking($vehicle, ['starts_at' => '2027-01-05T11:00:00Z', 'ends_at' => '2027-01-06T11:00:00Z']))
            ->assertCreated()->assertJsonPath('days', 1);
    }

    public function test_availability_shows_remaining_stock_and_excludes_inactive_models()
    {
        Sanctum::actingAs(User::factory()->create());
        $reserved = $this->vehicle();
        $available = $this->vehicle(['name' => 'Clio 4', 'price' => 250]);
        $this->vehicle(['name' => 'Inactive', 'status' => false]);
        $this->postJson('/api/reservations', $this->booking($reserved))->assertCreated();
        $query = http_build_query(['starts_at' => '2027-01-04T10:00:00Z', 'ends_at' => '2027-01-05T10:00:00Z', 'brand' => 'Renault', 'max_price' => 300]);
        $cars = $this->getJson('/api/vehicles?'.$query)->assertOk()->assertJsonCount(2)->json();
        $this->assertEquals(0, collect($cars)->firstWhere('id', $reserved->id)['available_quantity']);
        $this->assertEquals(1, collect($cars)->firstWhere('id', $available->id)['available_quantity']);
        $this->assertArrayNotHasKey('reservations', $cars[0]);
        $this->getJson('/api/vehicles?search=unknown')->assertOk()->assertExactJson([]);
        $this->getJson('/api/vehicles?starts_at=2027-01-01')->assertUnprocessable();
    }

    public function test_booking_rejects_underage_drivers_past_dates_and_inactive_vehicles()
    {
        Sanctum::actingAs(User::factory()->create());
        $vehicle = $this->vehicle();
        $this->postJson('/api/reservations', $this->booking($vehicle, ['driver_age' => 20]))->assertUnprocessable()->assertJsonValidationErrors('driver_age');
        $this->postJson('/api/reservations', $this->booking($vehicle, ['starts_at' => '2026-01-01']))->assertUnprocessable()->assertJsonValidationErrors('starts_at');
        $this->postJson('/api/reservations', $this->booking($vehicle, ['ends_at' => '2027-01-02']))->assertUnprocessable()->assertJsonValidationErrors('ends_at');
        $vehicle->update(['status' => false]);
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertUnprocessable()->assertJsonValidationErrors('vehicle_id');
    }

    public function test_customer_only_sees_and_cancels_their_own_bookings()
    {
        $owner = User::factory()->create();
        Sanctum::actingAs($owner);
        $vehicle = $this->vehicle();
        $id = $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated()->json('id');
        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/reservations')->assertExactJson([]);
        $this->postJson('/api/reservations/'.$id.'/cancel')->assertForbidden();
        Sanctum::actingAs($owner);
        $this->postJson('/api/reservations/'.$id.'/cancel')->assertOk()->assertJsonPath('status', 'cancelled');
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated();
    }

    public function test_admin_confirms_bookings_and_cannot_complete_them_early_or_revive_cancellations()
    {
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);
        $id = $this->postJson('/api/reservations', $this->booking($this->vehicle()))->json('id');
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $this->patchJson('/api/admin/reservations/'.$id, ['status' => 'confirmed'])->assertOk()->assertJsonPath('status', 'confirmed');
        $this->getJson('/api/admin/dashboard')->assertOk()->assertJsonPath('confirmed_value', 900);
        $this->patchJson('/api/admin/reservations/'.$id, ['status' => 'completed'])->assertUnprocessable();
        $this->patchJson('/api/admin/reservations/'.$id, ['status' => 'cancelled'])->assertOk();
        $this->patchJson('/api/admin/reservations/'.$id, ['status' => 'confirmed'])->assertUnprocessable();
    }

    public function test_admin_can_complete_after_return_and_customer_cannot_cancel_started_rental()
    {
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);
        $id = $this->postJson('/api/reservations', $this->booking($this->vehicle()))->json('id');
        $admin = User::factory()->create(['is_admin' => true]);
        Sanctum::actingAs($admin);
        $this->patchJson('/api/admin/reservations/'.$id, ['status' => 'confirmed'])->assertOk();
        Carbon::setTestNow('2027-01-04 12:00:00');
        Sanctum::actingAs($customer);
        $this->postJson('/api/reservations/'.$id.'/cancel')->assertUnprocessable();
        Carbon::setTestNow('2027-01-06 12:00:00');
        Sanctum::actingAs($admin);
        $this->patchJson('/api/admin/reservations/'.$id, ['status' => 'completed'])->assertOk()->assertJsonPath('status', 'completed');
    }

    public function test_vehicle_upload_update_and_delete()
    {
        Storage::fake('public');
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $fields = $this->vehicle()->only(['name', 'desc', 'seats', 'brand', 'gear', 'road', 'engine', 'price', 'status']);
        $fields['status'] = '1';
        $fields['img'] = UploadedFile::fake()->createWithContent('car.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aRcQAAAAASUVORK5CYII='));
        $response = $this->postJson('/api/admin/vehicles', $fields)->assertCreated();
        $id = $response->json('id');
        Storage::disk('public')->assertExists($response->json('img'));
        $this->get('/api/vehicles/'.$id.'/image')->assertOk();
        unset($fields['img']);
        $this->postJson('/api/admin/vehicles/'.$id, array_merge($fields, ['price' => 420, 'status' => '0']))->assertOk()->assertJsonPath('price', '420.00');
        $this->getJson('/api/vehicles')->assertJsonMissing(['id' => $id]);
        $this->getJson('/api/admin/vehicles')->assertJsonCount(2);
        $this->deleteJson('/api/admin/vehicles/'.$id)->assertNoContent();
        Storage::disk('public')->assertMissing($response->json('img'));
    }

    public function test_vehicle_with_booking_history_cannot_be_deleted()
    {
        Sanctum::actingAs(User::factory()->create());
        $vehicle = $this->vehicle();
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated();
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $this->deleteJson('/api/admin/vehicles/'.$vehicle->id)->assertConflict();
        $this->assertDatabaseHas('voiteurs', ['id' => $vehicle->id]);
    }

    public function test_contact_message_is_saved_and_only_admin_can_read_and_mark_it()
    {
        $this->postJson('/api/contact', ['name' => 'Salma', 'email' => 'salma@example.test', 'subject' => 'Location', 'message' => 'Bonjour, je souhaite préparer ma location.'])->assertCreated();
        $this->assertDatabaseCount('contact_messages', 1);
        $this->getJson('/api/admin/messages')->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $this->getJson('/api/admin/messages')->assertOk()->assertJsonCount(1);
        $this->patchJson('/api/admin/messages/'.ContactMessage::first()->id, ['is_read' => true])->assertOk()->assertJsonPath('is_read', true);
        $this->getJson('/api/admin/dashboard')->assertJsonPath('unread_messages', 0);
    }

    public function test_password_reset_revokes_existing_api_tokens()
    {
        Notification::fake();
        $user = User::factory()->create();
        $user->createToken('old-login');
        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();
        Notification::assertSentTo($user, \Illuminate\Auth\Notifications\ResetPassword::class);
        $token = Password::broker()->createToken($user);
        $this->postJson('/api/reset-password', ['email' => $user->email, 'token' => $token, 'password' => 'new-password-123', 'password_confirmation' => 'new-password-123'])->assertOk();
        $this->assertTrue(Hash::check('new-password-123', $user->fresh()->password));
        $this->assertEquals(0, $user->tokens()->count());
    }

    public function test_real_bearer_token_authenticates_and_logout_revokes_it()
    {
        $user = User::factory()->create();
        $token = $user->createToken('browser')->plainTextToken;
        $this->withToken($token)->getJson('/api/user')->assertOk()->assertJsonPath('id', $user->id);
        $this->withToken($token)->postJson('/api/logout')->assertNoContent();
        $this->assertDatabaseCount('personal_access_tokens', 0);
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/user')->assertUnauthorized();
    }

    public function test_five_cars_allow_five_overlapping_rentals_and_cancellation_releases_stock()
    {
        Sanctum::actingAs(User::factory()->create());
        $vehicle = $this->vehicle(['quantity' => 5]);
        $ids = [];
        for ($i = 0; $i < 5; $i++) {
            $ids[] = $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated()->json('id');
            $query = http_build_query(['starts_at' => '2027-01-03T10:00:00Z', 'ends_at' => '2027-01-05T11:00:00Z']);
            $this->getJson('/api/vehicles/'.$vehicle->id.'?'.$query)->assertOk()
                ->assertJsonPath('quantity', 5)->assertJsonPath('available_quantity', 4 - $i);
        }
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertUnprocessable();
        $this->postJson('/api/reservations/'.$ids[0].'/cancel')->assertOk();
        $this->getJson('/api/vehicles/'.$vehicle->id.'?'.$query)->assertJsonPath('available_quantity', 1);
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated();
        $later = http_build_query(['starts_at' => '2027-02-03T10:00:00Z', 'ends_at' => '2027-02-05T11:00:00Z']);
        $this->getJson('/api/vehicles/'.$vehicle->id.'?'.$later)->assertJsonPath('available_quantity', 5);
        $this->assertEquals(5, $vehicle->fresh()->quantity);
    }

    public function test_availability_uses_peak_simultaneous_rentals_not_sum_of_disjoint_bookings()
    {
        Sanctum::actingAs(User::factory()->create());
        $vehicle = $this->vehicle(['quantity' => 2]);
        $this->postJson('/api/reservations', $this->booking($vehicle, ['ends_at' => '2027-01-04T10:00:00Z']))->assertCreated();
        $this->postJson('/api/reservations', $this->booking($vehicle, ['starts_at' => '2027-01-04T10:00:00Z']))->assertCreated();
        $query = http_build_query(['starts_at' => '2027-01-03T10:00:00Z', 'ends_at' => '2027-01-05T11:00:00Z']);
        $this->getJson('/api/vehicles/'.$vehicle->id.'?'.$query)->assertJsonPath('available_quantity', 1);
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated();
        $this->getJson('/api/vehicles/'.$vehicle->id.'?'.$query)->assertJsonPath('available_quantity', 0);
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertUnprocessable();
    }

    public function test_admin_cannot_reduce_stock_below_existing_simultaneous_commitments()
    {
        Sanctum::actingAs(User::factory()->create());
        $vehicle = $this->vehicle(['quantity' => 5]);
        for ($i = 0; $i < 3; $i++) {
            $this->postJson('/api/reservations', $this->booking($vehicle))->assertCreated();
        }
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $fields = $vehicle->only(['name', 'desc', 'seats', 'brand', 'gear', 'road', 'engine', 'price', 'status']);
        $this->postJson('/api/admin/vehicles/'.$vehicle->id, array_merge($fields, ['quantity' => 2]))
            ->assertUnprocessable()->assertJsonValidationErrors('quantity');
        $this->assertEquals(5, $vehicle->fresh()->quantity);
        $this->postJson('/api/admin/vehicles/'.$vehicle->id, array_merge($fields, ['quantity' => 3]))
            ->assertOk()->assertJsonPath('quantity', 3);
    }

    public function test_zero_stock_is_unavailable_and_stock_updates_are_validated()
    {
        Sanctum::actingAs(User::factory()->create());
        $vehicle = $this->vehicle(['quantity' => 0]);
        $this->postJson('/api/reservations', $this->booking($vehicle))->assertUnprocessable();
        $this->getJson('/api/vehicles/'.$vehicle->id)->assertJsonPath('quantity', 0)->assertJsonPath('available_quantity', null);
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $fields = $vehicle->only(['name', 'desc', 'seats', 'brand', 'gear', 'road', 'engine', 'price', 'status']);
        $this->postJson('/api/admin/vehicles/'.$vehicle->id, array_merge($fields, ['quantity' => -1]))
            ->assertUnprocessable()->assertJsonValidationErrors('quantity');
    }

    public function test_serverless_photos_persist_in_database_and_can_be_replaced_and_deleted()
    {
        config(['rental.photo_storage' => 'database']);
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $vehicle = $this->vehicle();
        $fields = $vehicle->only(['name', 'desc', 'seats', 'brand', 'gear', 'road', 'engine', 'price', 'status', 'quantity']);
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aRcQAAAAASUVORK5CYII=');
        $fields['img'] = UploadedFile::fake()->createWithContent('car.png', $png);
        $created = $this->postJson('/api/admin/vehicles', $fields)->assertCreated();
        $id = $created->json('id');
        $firstPath = $created->json('img');
        $this->assertDatabaseHas('vehicle_images', ['path' => $firstPath]);
        $this->get('/api/vehicles/'.$id.'/image')->assertOk()->assertHeader('Content-Type', 'image/png')->assertContent($png);
        $fields['img'] = UploadedFile::fake()->createWithContent('replacement.png', $png);
        $updated = $this->postJson('/api/admin/vehicles/'.$id, $fields)->assertOk();
        $this->assertDatabaseMissing('vehicle_images', ['path' => $firstPath]);
        $this->assertDatabaseHas('vehicle_images', ['path' => $updated->json('img')]);
        $this->deleteJson('/api/admin/vehicles/'.$id)->assertNoContent();
        $this->assertDatabaseCount('vehicle_images', 0);
    }

    public function test_serverless_cache_supports_shared_atomic_rate_limiting()
    {
        $cache = \Illuminate\Support\Facades\Cache::store('database');
        $this->assertTrue($cache->add('shared-counter', 1, 60));
        $this->assertFalse($cache->add('shared-counter', 1, 60));
        $this->assertEquals(2, $cache->increment('shared-counter'));
        $this->assertEquals(2, $cache->get('shared-counter'));
    }
}
