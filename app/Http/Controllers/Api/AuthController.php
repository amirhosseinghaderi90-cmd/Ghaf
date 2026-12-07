<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\ApiHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // POST /api/auth/login
    public function login(Request $request)
    {
        // React این دو فیلد را می‌فرستد: personnelCode و password
        $personnelCode = $request->input('personnelCode');
        $password = $request->input('password');

        if (!$personnelCode || !$password) {
            return ApiHelper::error(422, 'VALIDATION', 'کد پرسنلی و رمز عبور را وارد کنید.');
        }

        // کاربر را با کد پرسنلی پیدا می‌کنیم
        $user = User::where('personal_code', $personnelCode)->first();

        // اگر کاربر نبود یا رمز غلط بود
        if (!$user || !Hash::check($password, $user->password)) {
            return ApiHelper::error(401, 'INVALID_CREDENTIALS', 'نام کاربری یا رمز عبور اشتباه است.');
        }

        // ساخت توکن (Sanctum)؛ React آن را در هدر Authorization می‌فرستد
        $token = $user->createToken('react-app')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => ApiHelper::userData($user),
        ]);
    }

    // POST /api/auth/logout
    public function logout(Request $request)
    {
        // توکن فعلی را پاک می‌کنیم تا دیگر کار نکند
        $request->user()->currentAccessToken()->delete();

        return response()->noContent(); // پاسخ 204
    }

    // GET /api/auth/me
    public function me(Request $request)
    {
        return response()->json(ApiHelper::userData($request->user()));
    }
}
