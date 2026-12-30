import { CircleSlash, Loader2, Workflow } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useCatalogStatus } from "@/hooks/useCatalog";
import { FLOW_STORE_API_BASE_PATH } from "@/lib/flow/catalogSource";

const managedByFlow = [
  "اختيار المنتجات يدويًا برقم الصنف (Item_No) من المحاسب 3",
  "أسماء المنتجات المعروضة للعملاء",
  "الأوصاف والصور",
  "أقسام المتجر",
  "أسعار البيع المعتمدة بعد المراجعة",
  "نشر المنتجات وإخفاؤها",
  "التوفر عبر SQL Connector",
];

const FlowCatalogSection = () => {
  const { data: status, isLoading } = useCatalogStatus();
  const connected = status?.state === "connected";
  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Workflow className="h-5 w-5 text-primary" />كتالوج Teryaq Flow</h2>
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <Badge variant={connected ? "default" : "outline"} className="gap-1">
              {!connected && <CircleSlash className="h-3 w-3" />}
              {connected ? "متصل" : "غير متصل"}
            </Badge>
          )}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {connected
            ? status?.message
            : "لم يتم ربط المتجر بـ Teryaq Flow بعد، لذلك لا يعرض المتجر أي منتجات حاليًا. لا توجد بيانات تجريبية أو أسعار مؤقتة في واجهة العملاء."}
        </p>
      </Card>

      <Card className="space-y-3 p-5">
        <h3 className="font-bold">ما سيُدار من Teryaq Flow</h3>
        <ul className="list-disc space-y-1 pr-5 text-sm text-muted-foreground">
          {managedByFlow.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="text-sm text-muted-foreground">
          لا توجد هنا أدوات لتعديل المنتجات أو الأسعار: هذه القرارات تُتخذ في Flow فقط حتى لا يوجد كتالوجان.
        </p>
      </Card>

      <Card className="space-y-2 p-5">
        <h3 className="font-bold">حالة الربط التقني</h3>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>مسار الواجهة المخطط: <code dir="ltr" className="rounded bg-muted px-1">{FLOW_STORE_API_BASE_PATH}</code> — لم تُحدَّد نقاط الاتصال بعد.</li>
          <li>المتجر لا يتصل بـ SQL Connector أو المحاسب 3 مباشرة.</li>
          <li>الطلبات ما زالت تُحفظ هنا وتُرسل عبر واتساب إلى أن تتوفر واجهة طلبات موثّقة في Flow.</li>
        </ul>
      </Card>
    </div>
  );
};

export default FlowCatalogSection;
