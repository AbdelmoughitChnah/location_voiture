<?php

namespace App\Http\Controllers;

use App\Http\Requests\VehicleRequest;
use App\Models\Voiteur;
use App\Services\FleetAvailability;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class VehicleController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:100', 'brand' => 'nullable|string|max:100',
            'gear' => 'nullable|in:manual,auto', 'max_price' => 'nullable|numeric|min:1',
            'starts_at' => 'nullable|required_with:ends_at|date',
            'ends_at' => 'nullable|required_with:starts_at|date|after:starts_at',
            'sort' => 'nullable|in:price_asc,price_desc,name',
        ]);
        $query = Voiteur::query();
        if (! $request->routeIs('admin.vehicles')) {
            $query->where('status', true);
        }
        $query->when($filters['search'] ?? null, fn ($q, $value) => $q->where('name', 'like', '%'.$value.'%'))
            ->when($filters['brand'] ?? null, fn ($q, $value) => $q->where('brand', $value))
            ->when($filters['gear'] ?? null, fn ($q, $value) => $q->where('gear', $value))
            ->when($filters['max_price'] ?? null, fn ($q, $value) => $q->where('price', '<=', $value));
        if (! empty($filters['starts_at'])) {
            $start = \Carbon\Carbon::parse($filters['starts_at'])->utc();
            $end = \Carbon\Carbon::parse($filters['ends_at'])->utc();
            $query->with(['reservations' => fn ($q) => $q->occupying()
                ->where('starts_at', '<', $end)->where('ends_at', '>', $start)]);
        }
        $sort = $filters['sort'] ?? 'name';

        return $query->orderBy($sort === 'name' ? 'name' : 'price', $sort === 'price_desc' ? 'desc' : 'asc')->get()
            ->map(function ($vehicle) use ($filters) {
                $vehicle->setAttribute('available_quantity', ! empty($filters['starts_at'])
                    ? app(FleetAvailability::class)->available($vehicle, Carbon::parse($filters['starts_at'])->utc(), Carbon::parse($filters['ends_at'])->utc()) : null);
                $vehicle->unsetRelation('reservations');

                return $vehicle;
            });
    }

    public function show(Request $request, Voiteur $vehicle)
    {
        $dates = $request->validate([
            'starts_at' => 'nullable|required_with:ends_at|date',
            'ends_at' => 'nullable|required_with:starts_at|date|after:starts_at',
        ]);
        $vehicle->setAttribute('available_quantity', ! empty($dates['starts_at'])
            ? app(FleetAvailability::class)->available($vehicle, Carbon::parse($dates['starts_at'])->utc(), Carbon::parse($dates['ends_at'])->utc()) : null);

        return $vehicle;
    }

    public function image(Voiteur $vehicle)
    {
        $path = str_starts_with($vehicle->img, 'fleet/')
            ? public_path($vehicle->img) : Storage::disk('public')->path($vehicle->img);
        abort_unless(is_file($path), 404);

        return response()->file($path, ['Cache-Control' => 'public, max-age=3600']);
    }

    public function store(VehicleRequest $request)
    {
        $data = $request->safe()->except('img');
        $data['img'] = $request->file('img')->store('vehicles', 'public');

        return response()->json(Voiteur::create($data), 201);
    }

    public function update(VehicleRequest $request, Voiteur $vehicle)
    {
        $data = $request->safe()->except('img');
        $oldImage = $vehicle->img;
        DB::transaction(function () use ($vehicle, &$data, $request) {
            $locked = Voiteur::whereKey($vehicle->id)->lockForUpdate()->firstOrFail();
            if (isset($data['quantity']) && $data['quantity'] < app(FleetAvailability::class)->futurePeak($locked)) {
                throw ValidationException::withMessages(['quantity' => 'Le nombre ne peut pas être inférieur aux locations simultanées déjà réservées.']);
            }
            if ($request->hasFile('img')) {
                $data['img'] = $request->file('img')->store('vehicles', 'public');
            }
            $locked->update($data);
        }, 3);
        if (isset($data['img']) && ! str_starts_with($oldImage, 'fleet/')) {
            Storage::disk('public')->delete($oldImage);
        }

        return $vehicle->fresh();
    }

    public function destroy(Voiteur $vehicle)
    {
        $deleted = DB::transaction(function () use ($vehicle) {
            $locked = Voiteur::whereKey($vehicle->id)->lockForUpdate()->firstOrFail();
            if ($locked->reservations()->exists()) {
                return false;
            }
            $locked->delete();

            return true;
        }, 3);
        if (! $deleted) {
            return response()->json(['message' => 'Ce véhicule possède des réservations. Désactivez-le pour conserver leur historique.'], 409);
        }
        if (! str_starts_with($vehicle->img, 'fleet/')) {
            Storage::disk('public')->delete($vehicle->img);
        }

        return response()->noContent();
    }
}
