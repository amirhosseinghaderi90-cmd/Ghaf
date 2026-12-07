<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * تست‌های ورود (POST /api/auth/login) و بررسی توکن
 * اجرا:  php artisan test --filter=LoginTest
 */
class LoginTest extends TestCase
{
    // قبل از هر تست دیتابیس خالی و از نو ساخته می‌شود
    // (فقط در دیتابیس تست؛ phpunit.xml را چک کنید)
    use RefreshDatabase;

    // یک کاربر آزمایشی می‌سازد (کد پرسنلی 123456 و رمز Pass@12345)
    private function makeUser(): User
    {
        $unitId = DB::table('Organizational_Unit')->insertGetId(['unit_name' => 'منابع انسانی']);

        return User::forceCreate([
            'full_name' => 'علی احمدی',
            'personal_code' => '123456',
            'password' => 'Pass@12345', // خودکار هش می‌شود
            'role' => 'employee',
            'unit_id' => $unitId,
        ]);
    }

    public function test_user_can_login_with_correct_data(): void
    {
        $this->makeUser();

        $response = $this->postJson('/api/auth/login', [
            'personnelCode' => '123456',
            'password' => 'Pass@12345',
        ]);

        $response->assertOk();
        $response->assertJsonStructure([
            'token',
            'user' => ['id', 'personnelCode', 'fullName', 'role', 'jobTitle'],
        ]);
        $response->assertJsonPath('user.personnelCode', '123456');
        $response->assertJsonPath('user.role', 'employee');
    }

    public function test_login_fails_with_wrong_password(): void
    {
        $this->makeUser();

        $response = $this->postJson('/api/auth/login', [
            'personnelCode' => '123456',
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(401);
        $response->assertJsonPath('code', 'INVALID_CREDENTIALS');
    }

    public function test_login_fails_with_unknown_personnel_code(): void
    {
        $this->makeUser();

        $response = $this->postJson('/api/auth/login', [
            'personnelCode' => '999999',
            'password' => 'Pass@12345',
        ]);

        $response->assertStatus(401);
        $response->assertJsonPath('code', 'INVALID_CREDENTIALS');
    }

    public function test_login_fails_when_fields_are_empty(): void
    {
        $response = $this->postJson('/api/auth/login', []);

        $response->assertStatus(422);
        $response->assertJsonPath('code', 'VALIDATION');
    }

    public function test_me_without_token_is_unauthorized(): void
    {
        $response = $this->getJson('/api/auth/me');

        $response->assertStatus(401);
    }

    public function test_me_with_token_returns_the_user(): void
    {
        $this->makeUser();

        // اول وارد می‌شویم و توکن را می‌گیریم
        $token = $this->postJson('/api/auth/login', [
            'personnelCode' => '123456',
            'password' => 'Pass@12345',
        ])->json('token');

        // بعد با همان توکن از /me اطلاعات را می‌خواهیم
        $response = $this->withToken($token)->getJson('/api/auth/me');

        $response->assertOk();
        $response->assertJsonPath('fullName', 'علی احمدی');
    }

    public function test_logout_deletes_the_token(): void
    {
        $this->makeUser();

        $token = $this->postJson('/api/auth/login', [
            'personnelCode' => '123456',
            'password' => 'Pass@12345',
        ])->json('token');

        // بعد از ورود یک توکن در دیتابیس هست
        $this->assertDatabaseCount('personal_access_tokens', 1);

        $this->withToken($token)->postJson('/api/auth/logout')->assertNoContent();

        // بعد از خروج توکن پاک شده است
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}
