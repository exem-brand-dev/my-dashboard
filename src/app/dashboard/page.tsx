import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">대시보드</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Welcome card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            환영합니다
          </h2>
          <p className="text-sm text-gray-600">
            {user?.email}님, 안녕하세요!
          </p>
        </div>

        {/* Placeholder cards */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            통계
          </h2>
          <p className="text-sm text-gray-600">
            여기에 통계 정보가 표시됩니다.
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            최근 활동
          </h2>
          <p className="text-sm text-gray-600">
            여기에 최근 활동이 표시됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
