import { FolderBrowser } from "@/components/folders/FolderBrowser";
import { PageShell } from "@/components/layout/PageShell";
import { getAllGroups } from "@/lib/db/groups";
import { getSchedulesByGroup } from "@/lib/db/schedules";
import { getTasksByGroup } from "@/lib/db/tasks";

interface FoldersPageProps {
  searchParams: Promise<{ group?: string }>;
}

export default async function FoldersPage({ searchParams }: FoldersPageProps) {
  const { group: groupParam } = await searchParams;
  const groups = await getAllGroups();

  const parsedGroupId = groupParam ? Number(groupParam) : NaN;
  const selectedGroupId =
    groups.find((g) => g.id === parsedGroupId)?.id ?? groups[0]?.id ?? null;

  const [schedules, tasks] = selectedGroupId
    ? await Promise.all([
        getSchedulesByGroup(selectedGroupId),
        getTasksByGroup(selectedGroupId),
      ])
    : [[], []];

  return (
    <PageShell>
      <FolderBrowser
        groups={groups}
        selectedGroupId={selectedGroupId}
        schedules={schedules}
        tasks={tasks}
      />
    </PageShell>
  );
}
