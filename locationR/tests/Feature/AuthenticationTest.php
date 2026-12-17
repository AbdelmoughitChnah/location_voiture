<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_authentication_pages_render()
    {
        $this->get('/login')->assertOk()->assertSee('build/assets/');
        $this->get('/register')->assertOk();
        $this->get('/home')->assertRedirect('/login');
    }

    public function test_web_registration_login_and_logout()
    {
        $credentials = ['email' => 'driver@example.test', 'password' => 'test-password'];
        $this->post('/register', array_merge($credentials, [
            'name' => 'Test Driver',
            'password_confirmation' => 'test-password',
        ]))->assertRedirect('/home');
        $this->assertAuthenticated();
        $this->get('/home')->assertOk();
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
        $this->post('/login', $credentials)->assertRedirect('/home');
        $this->assertAuthenticated();
    }

    public function test_api_registration_and_login_do_not_expose_passwords()
    {
        $credentials = ['email' => 'driver@example.test', 'password' => 'test-password', 'password_confirmation' => 'test-password'];
        $this->postJson('/api/register', array_merge($credentials, ['name' => 'Test Driver']))
            ->assertCreated()->assertJsonPath('user.email', $credentials['email'])
            ->assertJsonMissingPath('user.password')->assertJsonStructure(['token']);
        $this->postJson('/api/login', $credentials)->assertOk()->assertJsonMissingPath('user.password');
        $this->postJson('/api/login', array_merge($credentials, ['password' => 'wrong-password']))
            ->assertUnauthorized();
    }

    public function test_invalid_and_duplicate_registration_is_rejected()
    {
        $this->postJson('/api/register', [])->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'password']);
        $data = ['name' => 'Test Driver', 'email' => 'driver@example.test', 'password' => 'test-password', 'password_confirmation' => 'test-password'];
        $this->postJson('/api/register', $data)->assertCreated();
        $this->postJson('/api/register', $data)->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->postJson('/api/login', [])->assertUnprocessable();
    }

    public function test_missing_vehicle_image_returns_validation_error()
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $this->postJson('/api/addvoiteur', [])->assertUnprocessable()
            ->assertJsonValidationErrors('img');
    }
}
