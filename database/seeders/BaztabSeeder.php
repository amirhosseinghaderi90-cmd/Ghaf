<?php

namespace Database\Seeders;

use App\Models\Issue;
use App\Models\OrganizationalUnit;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
/**
 * داده‌ی آزمایشی (همان حساب‌های mock پروژه‌ی React)
 * اجرا:  php artisan db:seed --class=BaztabSeeder
 */
class BaztabSeeder extends Seeder
{
    public function run(): void
    {
        // ۵ واحد سازمانی. ⚠️ ترتیب مهم است (به ApiHelper::UNIT_CODES نگاه کنید)
        $units = ['منابع انسانی', 'مالی و حسابداری', 'فنی و زیرساخت', 'پشتیبانی و خدمات عمومی', 'اداری و دبیرخانه'];
        foreach ($units as $name) {
            // DB::table تایم‌استمپ نمی‌زند (جدول واحدها created_at و updated_at ندارد)
            DB::table('Organizational_Unit')->insert(['unit_name' => $name]);
        }

        // کاربران: [نام، کد پرسنلی، رمز، نقش، شماره واحد]
        $users = [
            ['علی احمدی', '123456', 'Pass@12345', 'employee', 1],
            ['شایان آبیار', '234567', 'Pass@12345', 'employee', 2],
            ['فاطمه یعقوبی', '345678', 'Pass@12345', 'employee', 3],
            ['امیرحسن عارف‌نیا', '456789', 'Pass@12345', 'employee', 4],
            ['نگار صادقی', '567890', 'Pass@12345', 'employee', 5],
            ['رضا نوری', '678901', 'Pass@12345', 'employee', 3],
            ['ایلیا وکیلی', '100001', 'Admin@12345', 'manager', 5],
        ];
        foreach ($users as [$name, $code, $password, $role, $unitId]) {
            // forceCreate چون unit_id در fillable مدل User نیست
            // (رمز خودکار هش می‌شود چون در مدل cast شده)
            User::forceCreate([
                'full_name' => $name,
                'personal_code' => $code,
                'password' => $password,
                'role' => $role,
                'unit_id' => $unitId,
            ]);
        }

        // چند تیکت نمونه: [شماره کاربر، شماره واحد، اهمیت، عنوان، شرح، چند روز پیش]
        $issues = [
            [1, 3, 4, 'قطعی مکرر اینترنت در طبقه سوم', 'از ابتدای هفته اینترنت طبقه سوم چندین بار در روز قطع می‌شود.', 0],
            [2, 2, 5, 'تأخیر در پرداخت حقوق ماه گذشته', 'حقوق ماه گذشته با بیش از ده روز تأخیر پرداخت شد.', 1],
            [4, 4, 3, 'خرابی سیستم تهویه اتاق جلسات', 'تهویه اتاق جلسات شمالی از دو هفته پیش کار نمی‌کند.', 1],
            [1, 1, 3, 'ابهام در قوانین مرخصی ساعتی', 'دستورالعمل مشخصی برای محاسبه مرخصی ساعتی وجود ندارد.', 2],
            [3, 3, 5, 'عدم دسترسی به VPN در ساعات اوج', 'در ساعات پایانی کار اتصال VPN برقرار نمی‌شود.', 2],
            [5, 5, 2, 'کمبود لوازم‌التحریر و کاغذ', 'ملزومات اداری طبقه دوم تمام شده است.', 3],
            [2, 2, 4, 'عدم تسویه تنخواه ماموریت', 'هزینه‌های ماموریت مهرماه هنوز تسویه نشده است.', 3],
            [6, 5, 3, 'تأخیر در ثبت نامه‌های ورودی دبیرخانه', 'نامه‌های ورودی گاهی تا سه روز بعد ثبت می‌شوند.', 4],
        ];
        foreach ($issues as [$userId, $unitId, $priority, $title, $description, $daysAgo]) {
            Issue::forceCreate([
                'user_id' => $userId,
                'unit_id' => $unitId,
                'title' => $title,
                'description' => $description,
                'priority_level' => $priority,
                'submitted_at' => now()->subDays($daysAgo),
            ]);
        }
    }
}
