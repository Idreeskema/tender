"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Search, Upload } from "lucide-react";
import {
  Button,
  ICON,
  Input,
  Select,
  TabPanel,
  ToastProvider,
  useToast,
  type TabItem,
} from "@/components/ui";
import { BlockEditor, BoilerplateList } from "./boilerplate";
import {
  AGENCY_TYPES,
  BOILERPLATE,
  CERTIFICATIONS,
  OUTCOMES,
  PAST_PROPOSALS,
  PERFORMANCE,
  RESUMES,
  makeUploaded,
  type BoilerplateBlock,
  type IndexStatus,
  type PastProposal,
} from "./data";
import { PastProposals, type ProposalFilters } from "./past-proposals";
import { ProposalDrawer } from "./proposal-drawer";
import { CertificationList, PerformanceList, ResumeTable } from "./records";
import { UploadDialog, type UploadItem } from "./upload-dialog";
import { PillTabs, pillSearch, pillSelect } from "./soft";

type TabId = "proposals" | "boilerplate" | "performance" | "resumes" | "certifications";

const SEARCH_LABEL: Record<TabId, string> = {
  proposals: "Search past proposals",
  boilerplate: "Search boilerplate",
  performance: "Search past performance",
  resumes: "Search resumes",
  certifications: "Search certifications",
};

const AGENCY_OPTIONS = [{ value: "all", label: "All agency types" }, ...AGENCY_TYPES.map((a) => ({ value: a, label: a }))];
const OUTCOME_OPTIONS = [{ value: "all", label: "All outcomes" }, ...OUTCOMES.map((o) => ({ value: o, label: o }))];
const YEAR_OPTIONS = [
  { value: "all", label: "All years" },
  ...Array.from(new Set(PAST_PROPOSALS.map((p) => p.year).filter((y): y is number => y !== null)))
    .sort((a, b) => b - a)
    .map((y) => ({ value: String(y), label: String(y) })),
];

export function LibraryView() {
  return (
    <ToastProvider>
      <LibraryInner />
    </ToastProvider>
  );
}

function LibraryInner() {
  const toast = useToast();
  const [tab, setTab] = useState<TabId>("proposals");
  const [query, setQuery] = useState("");
  const [agencyType, setAgencyType] = useState("all");
  const [outcome, setOutcome] = useState("all");
  const [year, setYear] = useState("all");

  const [proposals, setProposals] = useState<PastProposal[]>(PAST_PROPOSALS);
  const [blocks, setBlocks] = useState<BoilerplateBlock[]>(BOILERPLATE);
  const [openId, setOpenId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editor, setEditor] = useState<{ id: string | null } | null>(null);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nextBlock = useRef(1);
  useEffect(() => {
    const list = timers.current;
    // The seeded Processing file finishes indexing a few seconds after the page opens.
    list.push(
      setTimeout(() => {
        setProposals((cur) => cur.map((p) => (p.id === "pp-tcc" ? { ...p, status: "Indexed" } : p)));
      }, 9000),
    );
    return () => list.forEach(clearTimeout);
  }, []);

  const filters: ProposalFilters = { query, agencyType, outcome, year };
  const filtersActive = agencyType !== "all" || outcome !== "all" || year !== "all" || query.trim() !== "";
  const proposalFilterActive = agencyType !== "all" || outcome !== "all" || year !== "all";

  const tabs: TabItem[] = [
    { id: "proposals", label: "Past proposals", count: proposals.length },
    { id: "boilerplate", label: "Boilerplate", count: blocks.length },
    { id: "performance", label: "Past performance", count: PERFORMANCE.length },
    { id: "resumes", label: "Resumes", count: RESUMES.length },
    { id: "certifications", label: "Certifications", count: CERTIFICATIONS.length },
  ];

  function changeTab(id: string) {
    setTab(id as TabId);
    setQuery("");
  }

  function clearAll() {
    setQuery("");
    setAgencyType("all");
    setOutcome("all");
    setYear("all");
  }

  /** Adds uploaded files to the list as Processing, then flips each to Indexed on a short timer. */
  function startUpload(items: UploadItem[]) {
    setProposals((cur) => [...items.map((i) => makeUploaded(i.id, i.name, i.size, i.kind)), ...cur]);
    setTab("proposals");
    clearAll();
    items.forEach((item, n) => {
      timers.current.push(
        setTimeout(() => {
          setProposals((cur) => cur.map((p) => (p.id === item.id ? { ...p, status: "Indexed" } : p)));
        }, 2600 + n * 600),
      );
    });
  }

  const statusById = useMemo(() => {
    const m: Record<string, IndexStatus | undefined> = {};
    for (const p of proposals) m[p.id] = p.status;
    return m;
  }, [proposals]);

  function deleteProposal(id: string) {
    const p = proposals.find((x) => x.id === id);
    setProposals((cur) => cur.filter((x) => x.id !== id));
    setOpenId(null);
    if (p) toast({ message: `Deleted ${p.fileName}` });
  }

  function saveBlock(title: string, body: string) {
    const today = "2026-12-06";
    if (editor?.id) {
      setBlocks((cur) => cur.map((b) => (b.id === editor.id ? { ...b, title, body, updated: today, updatedBy: "Rosa Martinez" } : b)));
    } else {
      const id = `bp-new-${nextBlock.current++}`;
      setBlocks((cur) => [{ id, title, body, updated: today, updatedBy: "Rosa Martinez", usedIn: 0 }, ...cur]);
    }
    setEditor(null);
  }

  const openProposal = proposals.find((p) => p.id === openId) ?? null;
  const editing = editor?.id ? (blocks.find((b) => b.id === editor.id) ?? null) : null;

  return (
    <div className="flex min-h-full min-w-0 flex-col px-4 pb-8 md:px-6 md:pb-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 md:mb-5">
        <p className="type-body-s min-w-0 flex-1 basis-72 text-text-3">Your past proposals and reusable content. Tender drafts from these.</p>
        <Button variant="primary" leftIcon={<Upload {...ICON} />} onClick={() => setUploadOpen(true)}>
          Upload files
        </Button>
      </div>

      <PillTabs tabs={tabs} value={tab} onChange={changeTab} idBase="library" label="Library sections" className="-mx-1" />

      <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-4">
        <div className="w-full min-w-0 sm:max-w-xs sm:flex-1">
          <Input
            type="search"
            size="sm"
            className={pillSearch}
            aria-label={SEARCH_LABEL[tab]}
            placeholder={SEARCH_LABEL[tab]}
            leftIcon={<Search {...ICON} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {tab === "proposals" && (
          <>
            <Select
              size="sm"
              aria-label="Filter by agency type"
              options={AGENCY_OPTIONS}
              value={agencyType}
              onChange={setAgencyType}
              className={`w-full sm:w-40 sm:flex-none xl:w-48 ${pillSelect}`}
            />
            <Select
              size="sm"
              aria-label="Filter by outcome"
              options={OUTCOME_OPTIONS}
              value={outcome}
              onChange={setOutcome}
              className={`min-w-0 flex-1 sm:w-36 sm:flex-none xl:w-40 ${pillSelect}`}
            />
            <Select
              size="sm"
              aria-label="Filter by year"
              options={YEAR_OPTIONS}
              value={year}
              onChange={setYear}
              className={`min-w-0 flex-1 sm:w-32 sm:flex-none xl:w-36 ${pillSelect}`}
            />
            {proposalFilterActive && (
              <Button variant="ghost" size="sm" onClick={clearAll}>
                Clear
              </Button>
            )}
          </>
        )}
        {tab === "boilerplate" && (
          <Button variant="secondary" size="sm" className="sm:ml-auto" leftIcon={<Plus {...ICON} />} onClick={() => setEditor({ id: null })}>
            Add block
          </Button>
        )}
      </div>

      <div className="mt-3 md:mt-4">
        <TabPanel id="proposals" value={tab} idBase="library">
          <PastProposals
            proposals={proposals}
            filters={filters}
            filtersActive={filtersActive}
            onClear={clearAll}
            onOpen={setOpenId}
            onUpload={() => setUploadOpen(true)}
            openId={openId}
          />
        </TabPanel>
        <TabPanel id="boilerplate" value={tab} idBase="library">
          <BoilerplateList blocks={blocks} query={query} onEdit={(id) => setEditor({ id })} onAdd={() => setEditor({ id: null })} onClear={() => setQuery("")} />
        </TabPanel>
        <TabPanel id="performance" value={tab} idBase="library">
          <PerformanceList records={PERFORMANCE} query={query} onClear={() => setQuery("")} />
        </TabPanel>
        <TabPanel id="resumes" value={tab} idBase="library">
          <ResumeTable resumes={RESUMES} query={query} onClear={() => setQuery("")} />
        </TabPanel>
        <TabPanel id="certifications" value={tab} idBase="library">
          <CertificationList certs={CERTIFICATIONS} query={query} onClear={() => setQuery("")} />
        </TabPanel>
      </div>

      {openProposal && <ProposalDrawer key={openProposal.id} proposal={openProposal} onClose={() => setOpenId(null)} onDelete={deleteProposal} />}

      <UploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} onStart={startUpload} statusById={statusById} />

      {editor && <BlockEditor key={editor.id ?? "new"} block={editing} onClose={() => setEditor(null)} onSave={saveBlock} />}
    </div>
  );
}
