<?php

namespace App\Support;

use App\Models\Issue;
use App\Models\User;

/**
 * توابع کمکی مشترک بین کنترلرهای API
 * کارشان فقط تبدیل داده‌های دیتابیس به شکلی است که React انتظار دارد.
 */
class ApiHelper
{
    /**
     * React شناسه‌ی واحدها را به شکل متن می‌خواهد (hr, finance, ...)
     * ولی در دیتابیس شناسه‌ی واحد عدد است (1, 2, ...).
     * پس اینجا عدد را به متن تبدیل می‌کنیم.
     *
     * ⚠️ ترتیب باید با ترتیب ساخته شدن واحدها در BaztabSeeder یکی باشد:
     * واحد شماره 1 = منابع انسانی، 2 = مالی، ...
     */
    const UNIT_CODES = [
        1 => 'hr',
        2 => 'finance',
        3 => 'it',
        4 => 'support',
        5 => 'admin',
    ];

    // عدد واحد -> متن (مثلا 3 -> 'it')
    public static function unitCode($unitId)
    {
        return self::UNIT_CODES[$unitId] ?? 'admin';
    }

    // متن واحد -> عدد (مثلا 'it' -> 3). اگر پیدا نشد null برمی‌گرداند
    public static function unitNumber($code)
    {
        $number = array_search($code, self::UNIT_CODES);
        return $number === false ? null : $number;
    }

    // شماره تیکت: عدد 21 -> 'T001021'
    public static function ticketNumber($id)
    {
        return 'T' . str_pad(1000 + $id, 6, '0', STR_PAD_LEFT);
    }

    // برعکس بالایی: 'T001021' -> 21
    public static function idFromTicketNumber($ticketNumber)
    {
        return (int) substr($ticketNumber, 1) - 1000;
    }

    // کاربر دیتابیس -> کاربر مورد انتظار React
    public static function userData(User $user)
    {
        $unit = $user->unit;

        // در دیتابیس عنوان شغلی نداریم، پس از نقش و واحد می‌سازیم
        if ($user->role === 'manager') {
            $jobTitle = 'مدیر کل';
        } else {
            $jobTitle = 'کارمند ' . ($unit ? $unit->unit_name : '');
        }

        return [
            'id' => (string) $user->id,
            'personnelCode' => $user->personal_code,
            'fullName' => $user->full_name,
            'role' => $user->role,
            'jobTitle' => trim($jobTitle),
        ];
    }

    // تیکت دیتابیس -> تیکت مورد انتظار React
    public static function issueData(Issue $issue)
    {
        return [
            'id' => self::ticketNumber($issue->id),
            'title' => $issue->title,
            'description' => $issue->description,
            'unitId' => self::unitCode($issue->unit_id),
            'importance' => (int) $issue->priority_level,
            'createdAt' => date('c', strtotime($issue->submitted_at)),
            'authorId' => (string) $issue->user_id,
            'authorName' => $issue->user ? $issue->user->full_name : '',
        ];
    }

    // آمار تیکت‌ها (برای صفحه‌ی Home)
    public static function statsData($issues)
    {
        $byUnit = [];
        foreach (self::UNIT_CODES as $code) {
            $byUnit[$code] = 0;
        }

        foreach ($issues as $issue) {
            $byUnit[self::unitCode($issue->unit_id)]++;
        }

        return [
            'total' => $issues->count(),
            'byUnit' => $byUnit,
            'highImportance' => $issues->where('priority_level', '>=', 4)->count(),
        ];
    }

    // پاسخ خطا با همان قالبی که React می‌فهمد: { code, message }
    public static function error($status, $code, $message)
    {
        return response()->json(['code' => $code, 'message' => $message], $status);
    }
}
