import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { CommandScopeBar } from "../src/components/Command/Command";
import {
  FeedbackDialog,
  PageHeader,
  SelectableListHeader,
  SettingChoiceMenu,
  StatusDot,
  ViewTab,
  ViewTabs,
} from "../src/components/Shell";
import { AutoBatchSentinel } from "../src/components/VirtualList";
import { StudiaProvider } from "../src/provider";

describe("extracted shared shell and list primitives", () => {
  it("renders PageHeader hero variant and StatusDot inline variant", () => {
    const heroHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <PageHeader
          variant="hero"
          title="复试简历"
          description="编辑并导出 PDF"
          icon={<svg aria-hidden="true" class="st-icon" />}
        >
          <span>导出</span>
        </PageHeader>
      </StudiaProvider>
    ));
    expect(heroHtml).toContain("data-page-header-hero");
    expect(heroHtml).toContain("复试简历");
    expect(heroHtml).toContain("编辑并导出 PDF");
    expect(heroHtml).toContain("导出");

    const dotHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <StatusDot variant="inline" tone="success" label="可联系" title="近期活跃" />
      </StudiaProvider>
    ));
    expect(dotHtml).toContain('data-tone="success"');
    expect(dotHtml).toContain('title="近期活跃"');
    expect(dotHtml).toContain("可联系");
  });

  it("renders CommandScopeBar, ViewTabs, SettingChoiceMenu, and FeedbackDialog", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <CommandScopeBar
          scopes={[
            { id: "all", label: "全部" },
            { id: "doc", label: "文档" },
          ]}
          value="all"
          onValueChange={() => undefined}
          ariaLabel="筛选范围"
        />
        <ViewTabs aria-label="视图" value="a" onValueChange={() => undefined}>
          <ViewTab value="a">列表</ViewTab>
          <ViewTab value="b">统计</ViewTab>
        </ViewTabs>
        <SettingChoiceMenu
          label="服务来源"
          options={[
            { id: "official", label: "官方服务" },
            { id: "byok", label: "自带 API Key" },
          ]}
          value="official"
          onChange={() => undefined}
        />
        <FeedbackDialog
          open={false}
          onOpenChange={() => undefined}
          title="意见反馈"
          trigger={<span>Feedback</span>}
        />
      </StudiaProvider>
    ));
    expect(html).toContain("筛选范围");
    expect(html).toContain("st-underline-tabs");
    expect(html).toContain("服务来源 官方服务");
    expect(html).toContain("Feedback");
  });

  it("renders SelectableListHeader and sentinel visibility in SSR", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <SelectableListHeader
          checked="indeterminate"
          selectedCount={2}
          selectAllLabel="全选"
          onToggleAll={() => undefined}
          onClear={() => undefined}
          title={<span>共 3 项</span>}
          formatSelectedCount={(n) => `已选 ${n} 题`}
          clearLabel="取消选择"
        />
      </StudiaProvider>
    ));
    expect(html).toContain("已选 2 题");
    expect(html).toContain("取消选择");

    const withMore = renderToString(() => (
      <AutoBatchSentinel hasMore onLoadMore={() => undefined} />
    ));
    const noMore = renderToString(() => (
      <AutoBatchSentinel hasMore={false} onLoadMore={() => undefined} />
    ));
    expect(withMore).toContain('aria-hidden="true"');
    expect(noMore).not.toContain('aria-hidden="true"');
  });
});
