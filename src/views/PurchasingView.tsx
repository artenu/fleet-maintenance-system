// src/views/PurchasingView.tsx
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Container } from "@/components/layout";
import {
  Button,
  DataStatus,
  FilterChips,
  SearchInput,
  Tabs,
  type FilterChipItem,
  type TabItem,
} from "@/components/common";
import { Select } from "@/components/forms";
import {
  FinanceOrderModal,
  InvoiceDetailModal,
  InvoiceTable,
  PayablesCards,
  PriceListTable,
  RecapPanel,
  RequestInboxPanel,
  TireSalesPanel,
} from "@/components/purchasing";
import { ItemDetailModal, ItemFormModal, PageIntro, PurchaseOrderTable } from "@/components/sparepart";
import { usePermissions } from "@/hooks/auth";
import {
  useInventoryItemsQuery,
  usePayablesSummaryQuery,
  usePurchaseOrdersQuery,
  usePurchaseRequestsQuery,
  useSupplierInvoicesQuery,
} from "@/hooks/queries";
import { COMPANY_NAME } from "@/constants/company";
import type { InvoiceFilter, Notify, OrderFilter, OrderGroupFilter, PurchasingTab } from "@/types/SparepartView";
import {
  filterInvoices,
  filterOrders,
  filterStockItems,
  invoiceMatches,
  isRequestInPurchasing,
  itemInGroup,
  orderInGroup,
  isAwaitingInvoice,
  orderMatches,
} from "@/utils/sparepart";

const ORDER_CHIPS: Array<{ id: OrderFilter; label: string }> = [
  { id: "ALL", label: "Semua" },
  { id: "TO_APPROVE", label: "Perlu disetujui" },
  { id: "WAITING", label: "Menunggu barang" },
  { id: "LATE", label: "Terlambat dikirim" },
  { id: "TO_INVOICE", label: "Barang datang, belum ditagih" },
  { id: "DONE", label: "Selesai" },
];

const GROUP_OPTIONS: Array<{ value: OrderGroupFilter; label: string }> = [
  { value: "ALL", label: "Ban & sparepart" },
  { value: "TIRE", label: "Ban saja" },
  { value: "PART", label: "Sparepart saja" },
];

const INVOICE_CHIPS: Array<{ id: InvoiceFilter; label: string; dot?: string }> = [
  { id: "ALL", label: "Semua" },
  { id: "OVERDUE", label: "Terlambat", dot: "bg-red-500" },
  { id: "DUE_THIS_WEEK", label: "Jatuh tempo minggu ini", dot: "bg-amber-500" },
  { id: "ON_HOLD", label: "Ditahan" },
  { id: "PAID", label: "Lunas" },
];

/** Pembelian (Finance): permintaan gudang ➔ PO, setujui PO, tagihan & pembayaran, daftar harga, rekap */
export default function PurchasingView({ notify }: { notify: Notify }) {
  const { canManagePurchasing } = usePermissions();
  const orders = usePurchaseOrdersQuery();
  const requests = usePurchaseRequestsQuery();
  const invoices = useSupplierInvoicesQuery();
  const payables = usePayablesSummaryQuery();
  const items = useInventoryItemsQuery();

  const [tab, setTab] = useState<PurchasingTab>("requests");
  const [search, setSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("TO_APPROVE");
  const [invoiceFilter, setInvoiceFilter] = useState<InvoiceFilter>("ALL");
  const [group, setGroup] = useState<OrderGroupFilter>("ALL");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [itemId, setItemId] = useState<string | null>(null);
  const [isAddingItem, setIsAddingItem] = useState(false);

  const allOrders = useMemo(() => orders.data ?? [], [orders.data]);
  const allInvoices = useMemo(() => invoices.data ?? [], [invoices.data]);
  const allItems = useMemo(() => items.data ?? [], [items.data]);
  const groupOrders = useMemo(() => allOrders.filter((order) => orderInGroup(order, group)), [allOrders, group]);
  const groupInvoices = useMemo(() => {
    const orderIds = new Set(groupOrders.map((order) => order.id));
    return group === "ALL" ? allInvoices : allInvoices.filter((invoice) => orderIds.has(invoice.purchaseOrder.id));
  }, [allInvoices, groupOrders, group]);
  const groupItems = useMemo(() => allItems.filter((item) => itemInGroup(item, group)), [allItems, group]);
  const openRequestCount = (requests.data ?? []).filter((request) => isRequestInPurchasing(request.status)).length;
  const reviewCount = allOrders.filter((order) => order.status === "SUBMITTED").length;
  const toInvoiceCount = allOrders.filter(isAwaitingInvoice).length;
  const openInvoiceCount = allInvoices.filter((invoice) => invoice.status !== "PAID" && invoice.status !== "CANCELLED").length;

  const tabs: TabItem<PurchasingTab>[] = [
    { id: "requests", label: "Permintaan gudang", counts: [{ value: openRequestCount, title: "perlu diproses", variant: "info" }] },
    {
      id: "orders",
      label: "Purchase order",
      counts: [
        { value: reviewCount, title: "perlu disetujui", variant: "warning" },
        { value: toInvoiceCount, title: "siap ditagih", variant: "info" },
      ],
    },
    { id: "invoices", label: "Tagihan", counts: [{ value: openInvoiceCount, title: "belum lunas", variant: "danger" }] },
    { id: "prices", label: "Daftar harga" },
    { id: "sales", label: "Penjualan ban" },
    { id: "recap", label: "Rekap" },
  ];

  const orderChips: FilterChipItem<OrderFilter>[] = ORDER_CHIPS.map((chip) => ({
    ...chip,
    count: groupOrders.filter((order) => orderMatches(order, chip.id)).length,
    dotClassName: chip.id === "LATE" ? "bg-red-500" : undefined,
  }));
  const invoiceChips: FilterChipItem<InvoiceFilter>[] = INVOICE_CHIPS.map((chip) => ({
    id: chip.id,
    label: chip.label,
    count: groupInvoices.filter((invoice) => invoiceMatches(invoice, chip.id)).length,
    dotClassName: chip.dot,
  }));

  const visibleOrders = useMemo(() => filterOrders(groupOrders, search, orderFilter), [groupOrders, search, orderFilter]);
  const visibleInvoices = useMemo(() => filterInvoices(groupInvoices, search, invoiceFilter), [groupInvoices, search, invoiceFilter]);
  const visibleItems = useMemo(() => filterStockItems(groupItems, search, "ALL"), [groupItems, search]);
  const selectedInvoice = allInvoices.find((invoice) => invoice.id === invoiceId) ?? null;

  const query = tab === "orders" ? orders : tab === "invoices" ? invoices : items;
  const placeholder =
    tab === "orders" ? "Cari No. PO, supplier, atau barang…" : tab === "invoices" ? "Cari No. tagihan, Faktur Pajak, PO, atau supplier…" : "Cari nama, kode, atau part number…";

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <PageIntro title="Pembelian">
        Gudang mengirim permintaan, Purchasing membuat PO ke supplier, lalu <strong className="text-slate-900">Kepala Finance</strong> mengisi
        harga & menyetujui. Tagihan
        dicocokkan dengan PO dan barang yang diterima gudang; bayar sesuai jatuh tempo di tagihan supplier.
      </PageIntro>

      {payables.data && <PayablesCards summary={payables.data} />}

      <Tabs items={tabs} activeId={tab} onChange={setTab} />

      {tab === "requests" && <RequestInboxPanel notify={notify} />}

      {tab !== "recap" && tab !== "sales" && tab !== "requests" && (
        <>
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-3">
              <SearchInput value={search} onChange={setSearch} placeholder={placeholder} className="max-w-[420px]" />
              <div className="w-48">
                <Select
                  aria-label="Jenis barang"
                  options={GROUP_OPTIONS}
                  value={group}
                  onChange={(e) => setGroup(e.target.value as OrderGroupFilter)}
                />
              </div>
            </div>
            {tab === "prices" && canManagePurchasing && (
              <Button variant="primary" icon={Plus} onClick={() => setIsAddingItem(true)}>
                Tambah barang
              </Button>
            )}
          </div>
          <DataStatus isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />
        </>
      )}

      {tab === "orders" && orders.data && (
        <>
          <FilterChips items={orderChips} activeId={orderFilter} onChange={setOrderFilter} />
          <PurchaseOrderTable orders={visibleOrders} showPrices onSelect={(order) => setOrderId(order.id)} />
        </>
      )}

      {tab === "invoices" && invoices.data && (
        <>
          <FilterChips items={invoiceChips} activeId={invoiceFilter} onChange={setInvoiceFilter} />
          <InvoiceTable invoices={visibleInvoices} onSelect={(invoice) => setInvoiceId(invoice.id)} />
        </>
      )}

      {tab === "prices" && items.data && <PriceListTable items={visibleItems} onSelect={(item) => setItemId(item.id)} />}

      {tab === "sales" && <TireSalesPanel notify={notify} />}

      {tab === "recap" && <RecapPanel />}

      {isAddingItem && <ItemFormModal notify={notify} onClose={() => setIsAddingItem(false)} />}
      {orderId && (
        <FinanceOrderModal key={orderId} orderId={orderId} companyName={COMPANY_NAME} notify={notify} onClose={() => setOrderId(null)} />
      )}
      {selectedInvoice && (
        <InvoiceDetailModal key={selectedInvoice.id} invoice={selectedInvoice} notify={notify} onClose={() => setInvoiceId(null)} />
      )}
      {itemId && (
        <ItemDetailModal
          key={itemId}
          item={allItems.find((item) => item.id === itemId) ?? null}
          showPrices
          canEditMinimum={false}
          initialTab="prices"
          notify={notify}
          onClose={() => setItemId(null)}
        />
      )}
    </Container>
  );
}
