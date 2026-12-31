import { createSignal, For } from "solid-js";
import {
  Input,
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Toggle,
  ToggleGroup,
} from "studia-ui";
import { DatePicker } from "studia-ui/date-picker";
import { SearchableSelect } from "studia-ui/select";
import { t } from "./language";

export function FormControlsExample() {
  const [role, setRole] = createSignal("calculus");
  const [school, setSchool] = createSignal("10003");
  const [examDate, setExamDate] = createSignal<string | null>("2026-12-20");
  const [topicInput, setTopicInput] = createSignal("Integration by parts");
  const [autoReveal, setAutoReveal] = createSignal(true);
  const [mode, setMode] = createSignal<string[]>(["spaced"]);
  const [sliderVal, setSliderVal] = createSignal<number[]>([68]);
  const [showInvalid, setShowInvalid] = createSignal(false);

  const selectItems = () => [
    { value: "calculus", label: t("Calculus", "高等数学") },
    { value: "linear", label: t("Linear Algebra", "线性代数") },
    { value: "prob", label: t("Probability", "概率统计") },
  ];

  return (
    <div class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-2 border-b border-st-separator pb-2.5">
        <span class="text-xs text-st-muted">
          {t(
            "Adaptive Select, Input, optical Switch, Slider, and ToggleGroup",
            "自适应 Select、Input、光学 Switch、Slider 与 ToggleGroup",
          )}
        </span>
        <Switch checked={showInvalid()} onCheckedChange={setShowInvalid}>
          <span class="text-xs">{t("Invalid state", "校验错误态")}</span>
        </Switch>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <Select
          items={selectItems()}
          value={role()}
          onValueChange={(next) => {
            if (typeof next === "string") setRole(next);
          }}
        >
          <div class="st-select-field">
            <SelectLabel>{t("Subject", "学科分组")}</SelectLabel>
            <SelectTrigger aria-invalid={showInvalid() ? "true" : undefined}>
              <SelectValue placeholder={t("Choose a subject", "选择学科")} />
            </SelectTrigger>
          </div>
          <SelectContent>
            <For each={selectItems()}>
              {(item) => <SelectItem value={item.value}>{item.label}</SelectItem>}
            </For>
          </SelectContent>
        </Select>

        <div class="flex flex-col gap-1.5">
          <label for="pg-form-topic-input" class="text-xs font-medium text-st-foreground">
            {t("Topic filter", "知识点标题")}
          </label>
          <Input
            id="pg-form-topic-input"
            value={topicInput()}
            onValueChange={setTopicInput}
            clearable
            clearLabel={t("Clear topic", "清空知识点")}
            invalid={showInvalid()}
            placeholder={t("Enter topic", "输入知识点")}
          />
        </div>
      </div>

      <div class="grid items-end gap-3 sm:grid-cols-2">
        <Slider
          label={t("Session focus", "专注时长占比")}
          showValue
          value={sliderVal()}
          min={0}
          max={100}
          onValueChange={(val) => setSliderVal(Array.isArray(val) ? val : [val])}
        />

        <Meter value={sliderVal()[0] ?? 0} max={100}>
          <div class="flex items-center justify-between text-xs">
            <MeterLabel>{t("Completion", "目标完成度")}</MeterLabel>
            <MeterValue />
          </div>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Switch checked={autoReveal()} onCheckedChange={setAutoReveal}>
          <span class="text-xs text-st-muted">
            {t("Auto-reveal hints after submit", "交卷后自动展示提示")}
          </span>
        </Switch>

        <ToggleGroup
          size="sm"
          attached
          value={mode()}
          onValueChange={(next) => {
            if (next.length > 0) setMode(next);
          }}
          aria-label={t("Practice mode", "练习模式")}
        >
          <Toggle value="spaced">{t("FSRS queue", "间隔复习")}</Toggle>
          <Toggle value="timed">{t("Timed sprint", "限时冲刺")}</Toggle>
        </ToggleGroup>
      </div>

      <div class="grid gap-3 border-t border-st-separator pt-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-st-foreground">
            {t("SearchableSelect", "可搜索下拉选择器")}
          </span>
          <SearchableSelect
            searchable
            value={school()}
            onValueChange={setSchool}
            ariaLabel={t("Target university", "目标院校")}
            searchPlaceholder={t("Search name or alias…", "输入校名或简称…")}
            options={[
              { value: "10001", label: "北京大学", keywords: ["pku", "北大"] },
              { value: "10003", label: "清华大学", keywords: ["thu", "清华"] },
              { value: "10248", label: "上海交通大学", keywords: ["sjtu", "交大"] },
            ]}
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-st-foreground">
            {t("DatePicker", "日期选择器")}
          </span>
          <DatePicker
            value={examDate()}
            onValueChange={setExamDate}
            inputAriaLabel={t("Target date", "目标日期")}
            triggerAriaLabel={t("Open calendar", "打开日历")}
            contentAriaLabel={t("Choose target date", "选择目标日期")}
          />
        </div>
      </div>
    </div>
  );
}
