"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/shared/searchable-select";

type Option = { value: string; label: string };

interface ScopeSectionProps {
  revisionRounds: string;
  feedbackWindows: string;
  rushedProject: boolean;
  repeatClient: boolean;
  /** Minimal-feedback option: adds a "Next Step" bullet to the message. */
  minimalFeedbackNextStep: boolean;
  /** Optional name for that next step (e.g. "Final Deliverables"). */
  nextStepName: string;
  /** Soundcheck option: adds the music options link and a note explaining it. */
  soundcheck: boolean;
  soundcheckLink: string;
  /** Options sourced live from ClickUp's field definitions. When provided they
   *  replace the fallbacks below, so adding a ClickUp option needs no code
   *  change. */
  revisionOptions?: Option[];
  feedbackWindowOptions?: Option[];
  onRevisionRoundsChange: (value: string) => void;
  onFeedbackWindowsChange: (value: string) => void;
  onRushedProjectChange: (value: boolean) => void;
  onRepeatClientChange: (value: boolean) => void;
  onMinimalFeedbackNextStepChange: (value: boolean) => void;
  onNextStepNameChange: (value: string) => void;
  onSoundcheckChange: (value: boolean) => void;
  onSoundcheckLinkChange: (value: string) => void;
  /** Feedback window / deadline conflict warning, rendered under the controls. */
  conflictWarning?: React.ReactNode;
}

// Fallbacks used only when ClickUp options aren't available (e.g. API failure).
const fallbackRevisionOptions: Option[] = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
];

const fallbackFeedbackWindowOptions: Option[] = [
  { value: "Same day", label: "Same day" },
  { value: "24 Hours", label: "24 Hours" },
  { value: "48 Hours", label: "48 Hours" },
];

// Guarantee the currently-selected value is always a selectable option, so a
// real ClickUp value never renders as a blank select even if the options list
// is momentarily incomplete.
function withCurrentValue(options: Option[], current: string): Option[] {
  if (!current || options.some((o) => o.value === current)) return options;
  return [...options, { value: current, label: current }];
}

export function ScopeSection({
  revisionRounds,
  feedbackWindows,
  rushedProject,
  repeatClient,
  minimalFeedbackNextStep,
  nextStepName,
  soundcheck,
  soundcheckLink,
  revisionOptions,
  feedbackWindowOptions,
  onRevisionRoundsChange,
  onFeedbackWindowsChange,
  onRushedProjectChange,
  onRepeatClientChange,
  onMinimalFeedbackNextStepChange,
  onNextStepNameChange,
  onSoundcheckChange,
  onSoundcheckLinkChange,
  conflictWarning,
}: ScopeSectionProps) {
  const revisionOpts = withCurrentValue(
    revisionOptions?.length ? revisionOptions : fallbackRevisionOptions,
    revisionRounds
  );
  const feedbackOpts = withCurrentValue(
    feedbackWindowOptions?.length
      ? feedbackWindowOptions
      : fallbackFeedbackWindowOptions,
    feedbackWindows
  );
  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Scope</Label>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs text-muted-foreground">
            Revision Rounds
          </Label>
          <SearchableSelect
            options={revisionOpts}
            value={revisionRounds}
            onValueChange={onRevisionRoundsChange}
            placeholder="Select..."
          />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">
            Feedback Windows
          </Label>
          <SearchableSelect
            options={feedbackOpts}
            value={feedbackWindows}
            onValueChange={onFeedbackWindowsChange}
            placeholder="Select..."
          />
        </div>
      </div>
      {conflictWarning}
      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={repeatClient}
            onChange={(e) => onRepeatClientChange(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-[#6AC387]"
          />
          <span className="text-sm flex items-center gap-1.5">
            <span>🔁</span> Repeat Client
            <span className="text-xs text-muted-foreground font-normal">
              — removes explainer sections for returning clients
            </span>
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={rushedProject}
            onChange={(e) => onRushedProjectChange(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-[#6AC387]"
          />
          <span className="text-sm flex items-center gap-1.5">
            <span>🚨</span> Rushed Project
            <span className="text-xs text-muted-foreground font-normal">
              — adds strict feedback deadline notice
            </span>
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={minimalFeedbackNextStep}
            onChange={(e) => onMinimalFeedbackNextStepChange(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-[#6AC387]"
          />
          <span className="text-sm flex items-center gap-1.5">
            <span>⏭️</span> Minimal Feedback
            <span className="text-xs text-muted-foreground font-normal">
              — adds a note that light feedback moves us to the next step
            </span>
          </span>
        </label>
        {minimalFeedbackNextStep && (
          <div className="pl-6">
            <Label
              htmlFor="next-step-name"
              className="text-xs text-muted-foreground"
            >
              Next step (optional)
            </Label>
            <Input
              id="next-step-name"
              value={nextStepName}
              onChange={(e) => onNextStepNameChange(e.target.value)}
              placeholder="e.g. Final Deliverables"
              className="mt-1 h-8 text-sm"
            />
          </div>
        )}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={soundcheck}
            onChange={(e) => onSoundcheckChange(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-[#6AC387]"
          />
          <span className="text-sm flex items-center gap-1.5">
            <span>🎵</span> Soundcheck
            <span className="text-xs text-muted-foreground font-normal">
              — adds the music options link and a note explaining it
            </span>
          </span>
        </label>
        {soundcheck && (
          <div className="pl-6">
            <Label
              htmlFor="soundcheck-link"
              className="text-xs text-muted-foreground"
            >
              Soundcheck link
            </Label>
            <Input
              id="soundcheck-link"
              type="url"
              value={soundcheckLink}
              onChange={(e) => onSoundcheckLinkChange(e.target.value)}
              placeholder="https://soundcheck.consume-media.com/r/..."
              className="mt-1 h-8 text-sm"
            />
            {!/^https?:\/\/\S+$/i.test(soundcheckLink.trim()) && (
              <p className="mt-1 text-xs text-muted-foreground">
                {soundcheckLink.trim()
                  ? "That doesn't look like a link yet. Nothing is added until it starts with https://."
                  : "Paste the link to add Soundcheck to the message."}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
