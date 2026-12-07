<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Issue;
use App\Support\ApiHelper;
use Illuminate\Http\Request;

class IssueController extends Controller
{
    // POST /api/issues  (ثبت تیکت جدید)
    public function store(Request $request)
    {
        $unitNumber = ApiHelper::unitNumber($request->input('unitId'));
        $importance = (int) $request->input('importance');

        if (!$request->input('title') || !$request->input('description') || !$unitNumber || $importance < 1 || $importance > 5) {
            return ApiHelper::error(422, 'VALIDATION', 'اطلاعات تیکت کامل یا درست نیست.');
        }

        $issue = Issue::create([
            'user_id' => $request->user()->id,
            'unit_id' => $unitNumber,
            'title' => trim($request->input('title')),
            'description' => trim($request->input('description')),
            'priority_level' => $importance,
            'submitted_at' => now(),
        ]);

        return response()->json(ApiHelper::issueData($issue), 201);
    }

    // GET /api/issues/mine  (تیکت‌های خود کاربر)
    public function mine(Request $request)
    {
        $query = Issue::where('user_id', $request->user()->id);

        return response()->json($this->paginate($query, $request));
    }

    // GET /api/issues  (همه تیکت‌ها - فقط مدیر)
    public function index(Request $request)
    {
        if ($request->user()->role !== 'manager') {
            return ApiHelper::error(403, 'FORBIDDEN', 'شما به این بخش دسترسی ندارید.');
        }

        return response()->json($this->paginate(Issue::query(), $request));
    }

    // GET /api/issues/stats  (آمار همه تیکت‌ها - فقط مدیر)
    public function stats(Request $request)
    {
        if ($request->user()->role !== 'manager') {
            return ApiHelper::error(403, 'FORBIDDEN', 'شما به این بخش دسترسی ندارید.');
        }

        return response()->json(ApiHelper::statsData(Issue::all()));
    }

    // GET /api/issues/mine/stats  (آمار تیکت‌های خود کاربر)
    public function mineStats(Request $request)
    {
        $issues = Issue::where('user_id', $request->user()->id)->get();

        return response()->json(ApiHelper::statsData($issues));
    }

    // GET /api/issues/{id}  (جزئیات یک تیکت)
    public function show(Request $request, $ticketNumber)
    {
        $issue = Issue::with('user')->find(ApiHelper::idFromTicketNumber($ticketNumber));

        if (!$issue) {
            return ApiHelper::error(404, 'NOT_FOUND', 'تیکت مورد نظر پیدا نشد.');
        }

        // فقط ثبت‌کننده یا مدیر اجازه دیدن دارد
        $user = $request->user();
        if ($user->role !== 'manager' && $issue->user_id != $user->id) {
            return ApiHelper::error(403, 'FORBIDDEN', 'شما به این تیکت دسترسی ندارید.');
        }

        return response()->json(ApiHelper::issueData($issue));
    }

    /**
     * کد مشترک برای لیست‌ها: فیلتر واحد + صفحه‌بندی + جدیدترین اول
     * React این پارامترها را می‌فرستد: unitId, page, pageSize
     */
    private function paginate($query, Request $request)
    {
        // فیلتر واحد (اختیاری)
        $unitNumber = ApiHelper::unitNumber($request->query('unitId'));
        if ($unitNumber) {
            $query->where('unit_id', $unitNumber);
        }

        $page = max(1, (int) $request->query('page', 1));
        $pageSize = max(1, (int) $request->query('pageSize', 10));

        $total = $query->count();

        $issues = $query->with('user')
            ->orderBy('submitted_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip(($page - 1) * $pageSize)
            ->take($pageSize)
            ->get();

        return [
            'items' => $issues->map(fn ($issue) => ApiHelper::issueData($issue))->all(),
            'total' => $total,
            'page' => $page,
            'pageSize' => $pageSize,
        ];
    }
}
