// src/views/TireAuditScheduleView.tsx
import { usePermissions } from "@/hooks/auth";
import { useMonthlyAuditBoard } from "@/hooks/auditSchedule";
import type { TireAuditScheduleViewProps } from "@/types/TireAuditScheduleView/TireAuditScheduleViewTypes";
import { Container } from "@/components/layout";
import { Button, Card, DataStatus } from "@/components/common";
import { formatWeekdayDayMonth } from "@/utils/dateLabels";
import { RescheduleAuditModal } from "@/components/auditSchedule";
import {
  AuditMiniCalendar,
  AuditMonthHeader,
  CompletedAuditList,
  PendingAuditCard,
} from "@/components/auditSchedule/monthlyBoard";

/**
 * Jadwal Audit Unit — "versi sederhana": satu daftar per bulan + kalender kecil.
 */
export default function TireAuditScheduleView({
  truckList,
  onPlanAudit,
  onRescheduleTruck,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
}: TireAuditScheduleViewProps) {
  const { canRescheduleAudit, canInspectTires, canSubmitBap } =
    usePermissions();
  const permissions = { canRescheduleAudit, canInspectTires, canSubmitBap };
  const board = useMonthlyAuditBoard({
    truckList,
    onPlanAudit,
    onRescheduleTruck,
  });

  return (
    <Container className="flex flex-col gap-6 pb-12 animate-in fade-in duration-200">
      <AuditMonthHeader
        monthKey={board.monthKey}
        isCurrentMonth={board.isCurrentMonth}
        onGoToCurrentMonth={board.goToCurrentMonth}
        doneCount={board.doneCount}
        totalCount={board.totalCount}
        monthDueDate={board.monthDueDate}
        daysToMonthDue={board.daysToMonthDue}
      />

      <div className="flex items-start gap-6">
        <main className="flex flex-1 flex-col gap-3">
          <DataStatus isLoading={board.isLoading} error={board.loadError} />
          {board.selectedDay && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
              <span className="text-[15px] text-slate-700">
                Audit{" "}
                <strong className="text-slate-900">
                  {formatWeekdayDayMonth(board.selectedDay)}
                </strong>{" "}
                · {board.pendingRows.length} dijadwalkan,{" "}
                {board.completedRows.length} selesai
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={board.clearSelectedDay}
              >
                Lihat semua tanggal
              </Button>
            </div>
          )}

          <h2 className="text-lg font-extrabold text-slate-900">
            {board.isCurrentMonth ? "Belum selesai" : "Tidak selesai"} (
            {board.selectedDay ? board.pendingRows.length : board.pendingCount})
          </h2>

          {board.pendingRows.length === 0 && (
            <Card className="py-8! text-center text-sm text-slate-500">
              {board.selectedDay
                ? "Tidak ada truk yang dijadwalkan audit di tanggal ini."
                : "Semua truk sudah selesai diaudit bulan ini."}
            </Card>
          )}

          {board.pendingRows.map((row) => (
            <PendingAuditCard
              key={row.truck.id}
              row={row}
              today={board.today}
              isCurrentMonth={board.isCurrentMonth}
              permissions={permissions}
              isPlanning={board.planningTruckId === row.truck.id}
              onTogglePlanning={board.togglePlanning}
              onPickDate={board.confirmPlan}
              onOpenDispensation={board.openDispensation}
              onInspectTires={onNavigateTireInspection}
              onFillBap={onNavigateSurveyorInspection}
            />
          ))}

          <CompletedAuditList
            key={`${board.monthKey}-${board.selectedDay ?? "all"}`}
            rows={board.completedRows}
            defaultOpen={Boolean(board.selectedDay)}
          />
        </main>

        <AuditMiniCalendar
          monthKey={board.monthKey}
          today={board.today}
          dueDate={board.monthDueDate}
          plannedDates={board.plannedDates}
          completedDates={board.completedDates}
          selectedDay={board.selectedDay}
          onSelectDay={board.toggleSelectedDay}
          canGoNext={board.canGoNext}
          onPrevMonth={() => board.goToMonth(-1)}
          onNextMonth={() => board.goToMonth(1)}
          currentMonthKey={board.currentMonthKey}
          onOpenMonth={board.openMonth}
        />
      </div>

      <RescheduleAuditModal
        targetTruck={board.dispensationRow?.truck ?? null}
        currentDueDate={board.dispensationRow?.dueDate ?? null}
        newDueDate={board.dispensationDueDate}
        extendDays={board.extendDays}
        onExtendDaysChange={board.setExtendDays}
        rescheduleReason={board.dispensationReason}
        onRescheduleReasonChange={board.setDispensationReason}
        onClose={board.closeDispensation}
        onConfirm={board.confirmDispensation}
      />
    </Container>
  );
}
