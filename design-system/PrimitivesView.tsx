"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import {
  InputField,
  SelectField,
  TextField,
} from "@/components/ui/FormControls";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { NavButton } from "@/components/ui/NavButton";
import { Pill } from "@/components/ui/Pill";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Radio } from "@/components/ui/Radio";
import { ScrollArea, ScrollBar } from "@/components/ui/ScrollArea";
import { SearchInput } from "@/components/ui/SearchInput";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Switcher } from "@/components/ui/Switcher";
import { TileButton } from "@/components/ui/TileButton";
import { Toggle } from "@/components/ui/Toggle";
import styles from "./DesignSystemHub.module.css";

type Props = {
  itemId: string;
};

/** Renders complete interactive specimens and property contracts for each single UI Primitive (Atom). */
export function PrimitivesView({ itemId }: Props) {
  const [checkLive, setCheckLive] = useState(true);
  const [radioLive, setRadioLive] = useState<"option-a" | "option-b">(
    "option-a",
  );
  const [toggleLive, setToggleLive] = useState(true);
  const [toggleSmallLive, setToggleSmallLive] = useState(false);
  const [pillLeft, setPillLeft] = useState(true);
  const [pillRight, setPillRight] = useState(false);
  const [pillText, setPillText] = useState(true);
  const [navIcon, setNavIcon] = useState(true);
  const [navPill, setNavPill] = useState(true);
  const [navArrow, setNavArrow] = useState(true);
  const [tileIcon, setTileIcon] = useState(true);
  const [tileSub, setTileSub] = useState(true);
  const [initShowText, setInitShowText] = useState(true);
  const [initShowIcon, setInitShowIcon] = useState(false);
  const [dropSearch, setDropSearch] = useState(false);
  const [dropLeftIcon, setDropLeftIcon] = useState(false);
  const [dropRightIcon, setDropRightIcon] = useState(true);
  const [dropVal, setDropVal] = useState("general-1");
  const [switcherSm, setSwitcherSm] = useState<"left" | "right">("left");
  const [switcherXs, setSwitcherXs] = useState<"all" | "unread">("all");
  const [switcherPills, setSwitcherPills] = useState<
    "all" | "pending" | "active" | "grace" | "off"
  >("all");
  const [selectVal, setSelectVal] = useState("all");
  const [searchVal, setSearchVal] = useState("");
  const [textVal, setTextVal] = useState("isabela@trilumenai.com");
  const [insetVal, setInsetVal] = useState("TrilumenAI Inc.");
  const [smallInputVal, setSmallInputVal] = useState("");
  const [multiVal, setMultiVal] = useState("Multi-line workspace notes...");
  const [insetIndustry, setInsetIndustry] = useState("Software and Technology");

  switch (itemId) {
    case "p-avatar":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Photo Avatar Scale (3xs 16px through 4xl 96px — Image Only)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap} style={{ alignItems: "flex-end" }}>
              {(
                [
                  ["3xs", 16],
                  ["xxs", 20],
                  ["xs", 24],
                  ["sm", 32],
                  ["md", 40],
                  ["lg", 48],
                  ["xl", 56],
                  ["2xl", 64],
                  ["3xl", 80],
                  ["4xl", 96],
                ] as const
              ).map(([token, px]) => (
                <div key={token} className={styles.stackMd}>
                  <Avatar
                    name="Isabela Castillo"
                    size={token}
                    src="/images/settings/avatar-isabela.png"
                  />
                  <code className="type-paragraph-xsmall">
                    {token} ({px}px)
                  </code>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case "p-initials-avatar":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              Initials / Icon Avatar — Sizes &amp; Property Toggles
            </h3>
            <div className={styles.flexWrap}>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={initShowText}
                  onChange={(e) => setInitShowText(e.target.checked)}
                  label="Toggle initials text"
                />
                <span className="type-paragraph-xsmall">showInitials</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={initShowIcon}
                  onChange={(e) => setInitShowIcon(e.target.checked)}
                  label="Toggle icon"
                />
                <span className="type-paragraph-xsmall">showIcon</span>
              </label>
            </div>
          </div>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap} style={{ alignItems: "flex-end" }}>
              {(["xxs", "xs", "sm", "md", "lg", "xl"] as const).map((sz) => (
                <div key={sz} className={styles.stackMd}>
                  <InitialsAvatar
                    name="Kiley Nicholson"
                    size={sz}
                    showInitials={initShowText}
                    showIcon={initShowIcon}
                  />
                  <code className="type-paragraph-xsmall">{sz}</code>
                </div>
              ))}
              <div className={styles.stackMd}>
                <InitialsAvatar
                  name="Samata Team"
                  size="md"
                  icon="team"
                  showInitials={false}
                  showIcon
                />
                <code className="type-paragraph-xsmall">icon-only</code>
              </div>
              <div className={styles.stackMd}>
                <InitialsAvatar name="TrilumenAI" size="md" tone="soft" />
                <code className="type-paragraph-xsmall">tone=&quot;soft&quot;</code>
              </div>
            </div>
          </div>
        </div>
      );

    case "p-button":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            All 6 Variants
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <Button variant="primary" size="md">
                Primary
              </Button>
              <Button variant="secondary" size="md">
                Secondary
              </Button>
              <Button variant="white" size="md">
                White
              </Button>
              <Button variant="action" size="md">
                Action
              </Button>
              <Button variant="pills" size="md">
                Pills
              </Button>
              <Button variant="basic" size="md">
                Basic
              </Button>
            </div>
          </div>

          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            All 5 Sizes (xs, sm, md, lg, xl) &amp; Icon Positions
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <Button variant="primary" size="xs" showLeftIcon leftIcon="plus">
                XS (28px)
              </Button>
              <Button variant="primary" size="sm" showLeftIcon leftIcon="plus">
                SM (36px)
              </Button>
              <Button variant="primary" size="md" showLeftIcon leftIcon="plus">
                MD (40px)
              </Button>
              <Button variant="primary" size="lg" showRightIcon rightIcon="arrow-right">
                LG (44px)
              </Button>
              <Button variant="primary" size="xl" showRightIcon rightIcon="arrow-right">
                XL (50px)
              </Button>
            </div>
            <div className={styles.flexWrap}>
              <Button
                variant="secondary"
                size="xs"
                showLeftIcon
                leftIcon="settings-04"
              >
                Filter
              </Button>
              <Button variant="primary" size="xs" showLeftIcon leftIcon="plus">
                Add Employee
              </Button>
              <Button
                variant="basic"
                state="transparent"
                size="xl"
                mode="icon"
                leftIcon="three-dot"
                aria-label="Table action icon"
              />
              <Button
                variant="secondary"
                size="sm"
                mode="icon"
                leftIcon="search"
                aria-label="Icon button sm"
              />
              <Button
                variant="primary"
                size="md"
                mode="icon"
                leftIcon="plus"
                aria-label="Icon button md"
              />
            </div>
          </div>

          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Interactive States (Hover, Pressed, Focus, Disabled, Transparent)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <Button variant="primary" size="sm" state="hover">
                Hover
              </Button>
              <Button variant="primary" size="sm" state="pressed">
                Pressed
              </Button>
              <Button variant="primary" size="sm" state="focus">
                Focus
              </Button>
              <Button variant="primary" size="sm" disabled>
                Disabled Primary
              </Button>
              <Button variant="secondary" size="sm" disabled>
                Disabled Secondary
              </Button>
              <Button variant="basic" size="sm" state="transparent">
                Transparent Basic
              </Button>
            </div>
          </div>
        </div>
      );

    case "p-card":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Surfaces, Glow, Elevation &amp; Padding
          </h3>
          <div className={styles.gridCards}>
            <Card surface="default" elevation="xs">
              <strong className="type-label-medium-medium">
                surface=&quot;default&quot;
              </strong>
              <p className="type-paragraph-xsmall">
                White base surface with default border and shadow-xs.
              </p>
            </Card>
            <Card surface="default" glow elevation="xs">
              <strong className="type-label-medium-medium">
                surface=&quot;default&quot; + glow
              </strong>
              <p className="type-paragraph-xsmall">
                Used by AccessSummary and ProgramSignals right-rail panels.
              </p>
            </Card>
            <Card surface="brand" elevation="xs">
              <strong className="type-label-medium-medium">
                surface=&quot;brand&quot;
              </strong>
              <p className="type-paragraph-xsmall">
                Subtle off-white canvas (#f7fafa) used by CareAccess.
              </p>
            </Card>
            <Card surface="gradient" elevation="sm">
              <strong className="type-label-medium-medium">
                surface=&quot;gradient&quot;
              </strong>
              <p className="type-paragraph-xsmall">
                Warm orange-to-aqua brand gradient used by MetricCard and
                MetricWideBlock.
              </p>
            </Card>
          </div>
        </div>
      );

    case "p-checkbox":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Figma Checkbox Matrix (sm 16px &amp; md 20px)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={checkLive}
                  onChange={(e) => setCheckLive(e.target.checked)}
                  label="Interactive small checkbox"
                />
                <span className="type-label-medium-small">
                  Click me (Interactive sm)
                </span>
              </label>
            </div>

            <div className={styles.specTableWrap}>
              <table className={styles.specTable}>
                <thead>
                  <tr className="type-label-medium-small">
                    <th>State</th>
                    <th>sm Off</th>
                    <th>sm Check</th>
                    <th>sm Dash</th>
                    <th>md Off</th>
                    <th>md Check</th>
                    <th>md Dash</th>
                  </tr>
                </thead>
                <tbody>
                  {(["default", "hover", "focused", "disabled"] as const).map(
                    (st) => (
                      <tr key={st}>
                        <td className="type-label-medium-small">{st}</td>
                        <td>
                          <Checkbox size="sm" state={st} readOnly label={`sm off ${st}`} />
                        </td>
                        <td>
                          <Checkbox size="sm" checked state={st} readOnly label={`sm check ${st}`} />
                        </td>
                        <td>
                          <Checkbox size="sm" indeterminate state={st} readOnly label={`sm dash ${st}`} />
                        </td>
                        <td>
                          <Checkbox size="md" state={st} readOnly label={`md off ${st}`} />
                        </td>
                        <td>
                          <Checkbox size="md" checked state={st} readOnly label={`md check ${st}`} />
                        </td>
                        <td>
                          <Checkbox size="md" indeterminate state={st} readOnly label={`md dash ${st}`} />
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );

    case "p-dropdownmenu":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              DropdownMenu (1358:28407) — Search, Icons &amp; Hover Matrix
            </h3>
            <div className={styles.flexWrap}>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={dropSearch}
                  onChange={(e) => setDropSearch(e.target.checked)}
                  label="Toggle search bar"
                />
                <span className="type-paragraph-xsmall">showSearch</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={dropLeftIcon}
                  onChange={(e) => setDropLeftIcon(e.target.checked)}
                  label="Toggle left icons"
                />
                <span className="type-paragraph-xsmall">showLeftIcon</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={dropRightIcon}
                  onChange={(e) => setDropRightIcon(e.target.checked)}
                  label="Toggle right icons"
                />
                <span className="type-paragraph-xsmall">showRightIcon</span>
              </label>
            </div>
          </div>

          <div className={styles.canvasLight}>
            <div className={styles.flexWrap} style={{ alignItems: "flex-start" }}>
              <div style={{ width: 220 }}>
                <DropdownMenu
                  ariaLabel="Interactive dropdown menu"
                  value={dropVal}
                  onSelect={setDropVal}
                  showSearch={dropSearch}
                  showSearchLabel
                  searchLabel="Filter"
                  showLeftIcon={dropLeftIcon}
                  leftIcon="circle-hollow"
                  showRightIcon={dropRightIcon}
                  rightIcon="chevron-right"
                  options={[
                    { value: "general-1", label: "Immediately on activation" },
                    { value: "general-2", label: "30-day waiting period" },
                    { value: "general-3", label: "60-day waiting period" },
                    { value: "general-4", label: "Select a start date" },
                    { value: "general-5", label: "Custom grace policy", rightIcon: "settings-04" },
                  ]}
                />
              </div>
              <div style={{ width: 220 }}>
                <DropdownMenu
                  ariaLabel="Searchable dropdown preview"
                  showSearch
                  searchPlaceholder="Search options"
                  showSearchLeftIcon
                  value={dropVal}
                  onSelect={setDropVal}
                  options={[
                    "English (US)",
                    "English (UK)",
                    "Spanish (ES)",
                    "French (FR)",
                    "German (DE)",
                    "Portuguese (BR)",
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      );

    case "p-textfield":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Inputs, Dropdowns &amp; States (277:724)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.gridCards}>
              <InputField
                id="ds-inset-company"
                label="Regular Filled (Default)"
                value={insetVal}
                onChange={(e) => setInsetVal(e.target.value)}
                helperText="Figma boxed control used in Settings cards."
              />
              <InputField
                id="ds-small-input"
                label="Small Size + Icons"
                size="small"
                showLeftIcon
                leftIcon="search"
                showRightIcon
                rightIcon="help-circle"
                placeholder="Placeholder text"
                value={smallInputVal}
                onChange={(e) => setSmallInputVal(e.target.value)}
                helperText="Uses type-paragraph-small"
              />
              <InputField
                id="ds-focused-input"
                label="Explicit State: focused"
                state="focused"
                showRightIcon
                rightIcon="check-circle"
                defaultValue="Focus highlight border"
              />
              <InputField
                id="ds-disabled-input"
                label="Disabled Input"
                disabled
                defaultValue="locked@trilumenai.com"
                helperText="Muted --input-boxes-bg-disabled fill"
              />
              <InputField
                id="ds-multiline-input"
                label="Multiline Notes"
                multiline
                rows={2}
                value={multiVal}
                onChange={(e) => setMultiVal(e.target.value)}
              />
              <SelectField
                id="ds-inset-industry"
                label="SelectField (Dropdown)"
                value={insetIndustry}
                onChange={(e) => setInsetIndustry(e.target.value)}
                options={[
                  "Software and Technology",
                  "Healthcare",
                  "Financial Services",
                ]}
              />
              <TextField
                id="ds-email-default"
                label="Modal TextField Wrapper"
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
              />
            </div>
          </div>
        </div>
      );

    case "p-navbutton":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              NavButton Matrix (305:2091) — States &amp; Property Toggles
            </h3>
            <div className={styles.flexWrap}>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={navIcon}
                  onChange={(e) => setNavIcon(e.target.checked)}
                  label="Toggle left icon"
                />
                <span className="type-paragraph-xsmall">showIcon</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={navPill}
                  onChange={(e) => setNavPill(e.target.checked)}
                  label="Toggle Pill"
                />
                <span className="type-paragraph-xsmall">showPill</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={navArrow}
                  onChange={(e) => setNavArrow(e.target.checked)}
                  label="Toggle arrow"
                />
                <span className="type-paragraph-xsmall">showArrow</span>
              </label>
            </div>
          </div>
          <div className={styles.canvasLight} style={{ maxWidth: 280 }}>
            <NavButton
              label="Clicked (Active)"
              icon="home"
              showIcon={navIcon}
              badge={3}
              showPill={navPill}
              showArrow={navArrow}
              state="clicked"
              onClick={() => {}}
            />
            <NavButton
              label="Hover State"
              icon="analytics"
              showIcon={navIcon}
              badge={3}
              showPill={navPill}
              showArrow={navArrow}
              state="hover"
              onClick={() => {}}
            />
            <NavButton
              label="Default Route Link"
              href="/inbox"
              icon="inbox"
              showIcon={navIcon}
              badge={3}
              showPill={navPill}
              showArrow={navArrow}
            />
            <NavButton
              label="Danger Tone Button"
              tone="danger"
              showIcon={false}
              showPill={false}
              showArrow={false}
              onClick={() => {}}
            />
          </div>
        </div>
      );

    case "p-pill":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              Pill Matrix — Property Toggles &amp; All Variants
            </h3>
            <div className={styles.flexWrap}>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={pillLeft}
                  onChange={(e) => setPillLeft(e.target.checked)}
                  label="Toggle left icon"
                />
                <span className="type-paragraph-xsmall">showLeftIcon</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={pillText}
                  onChange={(e) => setPillText(e.target.checked)}
                  label="Toggle text"
                />
                <span className="type-paragraph-xsmall">showText</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={pillRight}
                  onChange={(e) => setPillRight(e.target.checked)}
                  label="Toggle right icon"
                />
                <span className="type-paragraph-xsmall">showRightIcon</span>
              </label>
            </div>
          </div>

          <div className={styles.canvasLight}>
            <strong className="type-label-medium-small">
              variant=&quot;display&quot; (Status Tags &amp; Average Setup)
            </strong>
            <div className={styles.flexWrap}>
              <Pill variant="display" tone="plain" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight}>
                Plain
              </Pill>
              <Pill variant="display" tone="success" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight}>
                Active
              </Pill>
              <Pill variant="display" tone="info" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight}>
                Pending
              </Pill>
              <Pill variant="display" tone="warning" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight}>
                Grace Period
              </Pill>
              <Pill variant="display" tone="error" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight}>
                Error
              </Pill>
            </div>

            <strong className="type-label-medium-small">
              variant=&quot;action&quot; (KPI Deltas &amp; Interactive Chips)
            </strong>
            <div className={styles.flexWrap}>
              <Pill variant="action" tone="plain" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight}>
                Plain
              </Pill>
              <Pill variant="action" tone="success" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight} rightIcon="arrow-up-right">
                12%
              </Pill>
              <Pill variant="action" tone="error" showLeftIcon={pillLeft} showText={pillText} showRightIcon={pillRight} rightIcon="arrow-down-right">
                1.25%
              </Pill>
            </div>

            <strong className="type-label-medium-small">
              variant=&quot;hash&quot;
            </strong>
            <div className={styles.flexWrap}>
              <Pill variant="hash">HASH</Pill>
              <Pill variant="hash">HRIS SYNC</Pill>
            </div>
          </div>
        </div>
      );

    case "p-progressbar":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Progress Steps (0%, 35%, 68%, 100%)
          </h3>
          <div className={styles.canvasLight} style={{ maxWidth: 360 }}>
            <ProgressBar label="Empty progress" value={0} />
            <ProgressBar label="Low progress" value={35} />
            <ProgressBar label="Target progress" value={68} />
            <ProgressBar label="Complete progress" value={100} />
          </div>
        </div>
      );

    case "p-searchinput":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Pill SearchInput States
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <SearchInput
                label="Compact toolbar search"
                placeholder="Search"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                style={{ width: 160 }}
              />
              <SearchInput
                label="Wide header search"
                placeholder="Try adoption or sessions"
                style={{ width: 280 }}
              />
            </div>
          </div>
        </div>
      );

    case "p-sectionheader":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            SectionHeader Configurations
          </h3>
          <div className={styles.canvasLight}>
            <SectionHeader icon="sparkles" title="With Leading Icon" />
            <SectionHeader
              icon="gantt-chart"
              title="With Trailing Action Slot"
              action={
                <Button variant="secondary" size="xs">
                  Action
                </Button>
              }
            />
          </div>
        </div>
      );

    case "p-select":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Select Triggers (inline &amp; pill) with Custom DropdownMenu
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <Select
                label="Inline selector"
                variant="inline"
                value={selectVal}
                options={[
                  { value: "all", label: "Overall Sessions" },
                  { value: "video", label: "Video Only" },
                ]}
                onChange={setSelectVal}
              />
              <Select
                label="Pill selector"
                variant="pill"
                value={selectVal}
                options={[
                  { value: "all", label: "All Departments" },
                  { value: "video", label: "Engineering" },
                ]}
                onChange={setSelectVal}
              />
              <Select
                label="Pill selector with icon"
                variant="pill"
                leftIcon="calendar"
                value={selectVal}
                options={[
                  { value: "all", label: "Jan 01 - July 31" },
                  { value: "video", label: "Aug 01 - Dec 31" },
                ]}
                onChange={setSelectVal}
              />
            </div>
          </div>
        </div>
      );

    case "p-radio":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Figma Radio Matrix (sm 16px &amp; md 20px)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <Radio
                name="ds-radio-demo"
                size="sm"
                showLabel
                label="Option A (Interactive sm)"
                checked={radioLive === "option-a"}
                onChange={() => setRadioLive("option-a")}
              />
              <Radio
                name="ds-radio-demo"
                size="md"
                showLabel
                label="Option B (Interactive md)"
                checked={radioLive === "option-b"}
                onChange={() => setRadioLive("option-b")}
              />
            </div>

            <div className={styles.specTableWrap}>
              <table className={styles.specTable}>
                <thead>
                  <tr className="type-label-medium-small">
                    <th>State</th>
                    <th>sm Off</th>
                    <th>sm On</th>
                    <th>md Off</th>
                    <th>md On</th>
                  </tr>
                </thead>
                <tbody>
                  {(["default", "hover", "focused", "disabled"] as const).map(
                    (st) => (
                      <tr key={st}>
                        <td className="type-label-medium-small">{st}</td>
                        <td>
                          <Radio size="sm" state={st} checked={false} readOnly label={`sm off ${st}`} />
                        </td>
                        <td>
                          <Radio size="sm" state={st} checked readOnly label={`sm on ${st}`} />
                        </td>
                        <td>
                          <Radio size="md" state={st} checked={false} readOnly label={`md off ${st}`} />
                        </td>
                        <td>
                          <Radio size="md" state={st} checked readOnly label={`md on ${st}`} />
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );

    case "p-scrollarea":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            ScrollBar Primitives (1688:28257) &amp; ScrollArea Container
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap} style={{ alignItems: "center" }}>
              <div className={styles.stackMd}>
                <ScrollBar orientation="vertical" />
                <code className="type-paragraph-xsmall">vertical (5×130)</code>
              </div>
              <div className={styles.stackMd}>
                <ScrollBar orientation="horizontal" />
                <code className="type-paragraph-xsmall">horizontal (130×5)</code>
              </div>
              <ScrollArea
                maxHeight={120}
                style={{
                  width: 300,
                  padding: 12,
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-primary)",
                }}
              >
                <div style={{ display: "grid", gap: 8 }}>
                  {[
                    "Audit record 1 — Benefit limit updated",
                    "Audit record 2 — 2FA enabled for Admin",
                    "Audit record 3 — Aisha invited (Manager)",
                    "Audit record 4 — CSV upload processed",
                    "Audit record 5 — BambooHR sync completed",
                    "Audit record 6 — Monthly invoice generated",
                  ].map((item) => (
                    <span key={item} className="type-paragraph-xsmall">
                      {item}
                    </span>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>
      );

    case "p-statusbadge":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            StatusBadge Variants (540:14182)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              {(
                [
                  "check",
                  "dash",
                  "cross",
                  "waiting",
                  "warning",
                  "check-dark",
                ] as const
              ).map((variant) => (
                <div key={variant} className={styles.stackMd}>
                  <StatusBadge variant={variant} />
                  <code className="type-paragraph-xsmall">{variant}</code>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case "p-switcher":
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Switcher (713:13188) — sm, xs (with counter badge), &amp; multi-pill
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.gridCards}>
              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  variant=&quot;sm&quot; (Gradient Active Pill)
                </span>
                <Switcher
                  variant="sm"
                  value={switcherSm}
                  onChange={setSwitcherSm}
                  options={[
                    { value: "left", label: "Individual" },
                    { value: "right", label: "Bulk CSV" },
                  ]}
                />
              </div>

              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  variant=&quot;xs&quot; (Inbox Specimen + Badge)
                </span>
                <Switcher
                  variant="xs"
                  value={switcherXs}
                  onChange={setSwitcherXs}
                  options={[
                    { value: "all", label: "All" },
                    { value: "unread", label: "Unread", badge: 3 },
                  ]}
                />
              </div>

              <div className={styles.stackMd}>
                <span className="type-label-medium-small">
                  variant=&quot;pills&quot; (Multi-Segment Switcher2)
                </span>
                <Switcher
                  variant="pills"
                  value={switcherPills}
                  onChange={setSwitcherPills}
                  options={[
                    { value: "all", label: "All" },
                    { value: "pending", label: "Pending" },
                    { value: "active", label: "Active" },
                    { value: "grace", label: "Grace Period" },
                    { value: "off", label: "Deactivated" },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      );

    case "p-tilebutton":
      return (
        <div className={styles.stage}>
          <div className={styles.docHeaderTop}>
            <h3 className="type-heading-h6">
              TileButton / Tile Horizontal (2449:165665)
            </h3>
            <div className={styles.flexWrap}>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={tileIcon}
                  onChange={(e) => setTileIcon(e.target.checked)}
                  label="Toggle icon"
                />
                <span className="type-paragraph-xsmall">showIcon</span>
              </label>
              <label className={styles.toggleRow}>
                <Checkbox
                  size="sm"
                  checked={tileSub}
                  onChange={(e) => setTileSub(e.target.checked)}
                  label="Toggle subtitle"
                />
                <span className="type-paragraph-xsmall">showSubtitle</span>
              </label>
            </div>
          </div>
          <div className={styles.gridCards}>
            {(
              ["default", "hover", "focused", "pressed", "disabled"] as const
            ).map((st) => (
              <TileButton
                key={st}
                icon="invite"
                showIcon={tileIcon}
                showSubtitle={tileSub}
                title={`State: ${st}`}
                description="Tile Horizontal subtitle"
                state={st}
                onClick={() => {}}
              />
            ))}
          </div>
        </div>
      );

    default:
      return (
        <div className={styles.stage}>
          <h3 className={`${styles.stageSubhead} type-heading-h6`}>
            Toggle Switch (524:3369) — md (40×20) &amp; sm (36×18)
          </h3>
          <div className={styles.canvasLight}>
            <div className={styles.flexWrap}>
              <div className={styles.stackMd}>
                <Toggle
                  size="md"
                  checked={toggleLive}
                  onCheckedChange={setToggleLive}
                  label="Interactive medium switch"
                />
                <code className="type-paragraph-xsmall">
                  md 40×20 ({toggleLive ? "On" : "Off"})
                </code>
              </div>
              <div className={styles.stackMd}>
                <Toggle
                  size="sm"
                  checked={toggleSmallLive}
                  onCheckedChange={setToggleSmallLive}
                  label="Interactive small switch"
                />
                <code className="type-paragraph-xsmall">
                  sm 36×18 ({toggleSmallLive ? "On" : "Off"})
                </code>
              </div>
              <div className={styles.stackMd}>
                <Toggle defaultChecked={false} label="Default unchecked" />
                <code className="type-paragraph-xsmall">Unchecked</code>
              </div>
              <div className={styles.stackMd}>
                <Toggle defaultChecked disabled label="Disabled checked" />
                <code className="type-paragraph-xsmall">Disabled</code>
              </div>
            </div>
          </div>
        </div>
      );
  }
}
