<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreIssueRequest;
use App\Models\Issue;
use App\Support\ApiHelper;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IssueController extends Controller
{
    // POST /api/issues  (ثبت تیکت جدید)
    public function store(StoreIssueRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $issue = Issue::create([
            'user_id' => $request->user()->id,
            'unit_id' => ApiHelper::unitNumber($validated['unitId']),
            'title' => $validated['title'],
            'description' => $validated['description'],
            'priority_level' => (int) $validated['importance'],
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
    public function stats(Request $request): JsonResponse
    {
        if ($request->user()->role !== 'manager') {
            return ApiHelper::error(403, 'FORBIDDEN', 'شما به این بخش دسترسی ندارید.');
        }

        return response()->json($this->buildStats(Issue::query()));
    }

    // GET /api/issues/mine/stats  (آمار تیکت‌های خود کاربر)
    public function mineStats(Request $request): JsonResponse
    {
        $query = Issue::where('user_id', $request->user()->id);

        return response()->json($this->buildStats($query));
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
        $pageSize = min(100, max(1, (int) $request->query('pageSize', 10)));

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

    /**
     * Compute issue statistics in SQL instead of loading all models into memory.
     *
     * @return array{total: int, byUnit: array<string, int>, highImportance: int}
     */
    private function buildStats(Builder $query): array
    {
        $byUnit = array_fill_keys(array_values(ApiHelper::UNIT_CODES), 0);

        $unitCounts = (clone $query)
            ->selectRaw('unit_id, COUNT(*) as aggregate')
            ->groupBy('unit_id')
            ->pluck('aggregate', 'unit_id');

        foreach ($unitCounts as $unitId => $count) {
            $byUnit[ApiHelper::unitCode((int) $unitId)] += (int) $count;
        }

        $summary = (clone $query)
            ->selectRaw('COUNT(*) as total, COALESCE(SUM(CASE WHEN priority_level >= 4 THEN 1 ELSE 0 END), 0) as high_importance')
            ->first();

        return [
            'total' => (int) ($summary->total ?? 0),
            'byUnit' => $byUnit,
            'highImportance' => (int) ($summary->high_importance ?? 0),
        ];
    }
}
