<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\IssueController;
use Illuminate\Support\Facades\Route;

// همه‌ی آدرس‌های این فایل خودکار با /api شروع می‌شوند
// مثلا: POST http://localhost:8000/api/auth/login

// ورود (بدون نیاز به توکن)
Route::post('/auth/login', [AuthController::class, 'login']);

// آدرس‌های زیر توکن لازم دارند (auth:sanctum)
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // ⚠️ آدرس‌های ثابت (mine, stats) باید قبل از /issues/{id} بیایند
    Route::get('/issues/mine/stats', [IssueController::class, 'mineStats']);
    Route::get('/issues/mine', [IssueController::class, 'mine']);
    Route::get('/issues/stats', [IssueController::class, 'stats']);
    Route::get('/issues', [IssueController::class, 'index']);
    Route::post('/issues', [IssueController::class, 'store']);
    Route::get('/issues/{id}', [IssueController::class, 'show']);
});
