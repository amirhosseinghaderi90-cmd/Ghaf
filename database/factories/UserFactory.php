<?php

namespace Database\Factories;

use App\Models\OrganizationalUnit;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $unitId = OrganizationalUnit::query()->value('id')
            ?? OrganizationalUnit::create(['unit_name' => 'منابع انسانی'])->id;

        return [
            'full_name' => fake()->name(),
            'personal_code' => (string) fake()->unique()->numberBetween(100000, 999999),
            'password' => static::$password ??= Hash::make('Pass@12345'),
            'role' => 'employee',
            'unit_id' => $unitId,
        ];
    }

    /**
     * Indicate that the user is a general manager.
     */
    public function manager(): static
    {
        return $this->state(fn (array $attributes): array => [
            'role' => 'manager',
        ]);
    }

    /**
     * Indicate that the user is an employee.
     */
    public function employee(): static
    {
        return $this->state(fn (array $attributes): array => [
            'role' => 'employee',
        ]);
    }
}
