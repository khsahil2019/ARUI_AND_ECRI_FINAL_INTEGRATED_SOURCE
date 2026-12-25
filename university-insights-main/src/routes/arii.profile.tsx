import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { StepList, SaveIndicator } from "@/components/ari/progress";
import { AnswerCardGroup } from "@/components/ari/answer-card";
import { SegmentedControl } from "@/components/ari/segmented-control";
import { Field, SelectField, TextInput } from "@/components/ari/form-field";
import { Panel } from "@/components/ari/panel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChoiceOption } from "@/lib/catalogue";
import {
  computeProfileCompleteness,
  filterPersistableProfileValues,
  getDefaultNumberBounds,
  resolveFieldOptions,
  validateProfileField,
  validateProfileStep,
} from "@/lib/arii-profile";
import type { ProfileFieldDefinition, ProfileValue, ProfileValues } from "@/api/types";
import { queries, useSaveProfile } from "@/api/hooks";

export const Route = createFileRoute("/arii/profile")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId;
    if (assessmentId) {
      await Promise.all([
        context.queryClient.ensureQueryData(queries.profileForm()).catch(() => undefined),
        context.queryClient.ensureQueryData(queries.profile(assessmentId)).catch(() => undefined),
      ]);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "ARII Context Profile — Institutional AI Resilience Index" },
      {
        name: "description",
        content:
          "A guided 25-field setup that helps the ARII assessment understand your institution's type, mandate, scale, geography, research intensity and AI exposure.",
      },
    ],
  }),
  component: AruiProfilePage,
});

function AruiProfilePage() {
  const navigate = useNavigate();
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId as string | undefined;
  const { data: form } = useQuery(queries.profileForm());
  const { data: profile } = useQuery({
    ...queries.profile(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const save = useSaveProfile(assessmentId || "");

  const [step, setStep] = useState(0);
  const [values, setValues] = useState<ProfileValues>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [stepBannerError, setStepBannerError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  const hydratedAssessmentRef = useRef<string | null>(null);
  const latestValuesRef = useRef<ProfileValues>({});
  const dirtyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!profile?.values) return;
    if (hydratedAssessmentRef.current !== (assessmentId || null) || !dirtyRef.current) {
      hydratedAssessmentRef.current = assessmentId || null;
      latestValuesRef.current = profile.values;
      setValues(profile.values);
    }
  }, [assessmentId, profile?.values]);

  const selectedState = typeof values.IP04 === "string" ? values.IP04.trim() : "";
  const districtsQuery = useQuery(queries.stateDistricts(selectedState));

  const districtOptions = useMemo<ChoiceOption[]>(
    () => (districtsQuery.data?.districts ?? []).map((d) => ({ value: d, label: d })),
    [districtsQuery.data?.districts],
  );
  const districtValidationOptions = useMemo<ChoiceOption[]>(
    () => (districtsQuery.isLoading ? [] : districtOptions),
    [districtsQuery.isLoading, districtOptions],
  );
  const stepsRef = useRef(form?.steps ?? []);
  stepsRef.current = form?.steps ?? [];
  const districtOptionsRef = useRef(districtValidationOptions);
  districtOptionsRef.current = districtValidationOptions;

  // Clear stale district only when districts for the selected state finish loading and disagree
  useEffect(() => {
    if (!selectedState || districtsQuery.isLoading || !districtsQuery.data) return;
    const currentDistrict = values.IP05;
    if (
      typeof currentDistrict === "string" &&
      currentDistrict.length > 0 &&
      !districtsQuery.data.districts.includes(currentDistrict)
    ) {
      const next = { ...latestValuesRef.current, IP05: null };
      latestValuesRef.current = next;
      setValues(next);
    }
  }, [selectedState, districtsQuery.isLoading, districtsQuery.data, values.IP05]);

  const flushNow = async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!dirtyRef.current || !assessmentId) return;
    dirtyRef.current = false;
    const payloadValues = filterPersistableProfileValues(
      stepsRef.current,
      latestValuesRef.current,
      districtOptionsRef.current,
    );
    await save.mutateAsync(payloadValues);
  };

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (dirtyRef.current && assessmentId) {
        dirtyRef.current = false;
        save.mutate(
          filterPersistableProfileValues(
            stepsRef.current,
            latestValuesRef.current,
            districtOptionsRef.current,
          ),
        );
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (!form || !profile) {
    return <PagePending />;
  }

  const setFieldValue = (id: string, v: ProfileValue, shouldSaveNow = true) => {
    const prev = latestValuesRef.current;
    const next: ProfileValues = { ...prev, [id]: v };
    if (id === "IP04" && v !== prev.IP04) {
      next.IP05 = null;
    }
    latestValuesRef.current = next;
    setValues(next);
    setTouched((t) => ({ ...t, [id]: true }));
    setStepBannerError(null);

    if (!shouldSaveNow || !assessmentId) return;
    dirtyRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (!dirtyRef.current || !assessmentId) return;
      dirtyRef.current = false;
      save.mutate(
        filterPersistableProfileValues(
          form.steps,
          latestValuesRef.current,
          districtValidationOptions,
        ),
      );
    }, 500);
  };

  const steps = form.steps;
  const current = steps[step]!;
  const isLast = step === steps.length - 1;
  const completed = steps
    .filter(
      (s) => Object.keys(validateProfileStep(s, values, districtValidationOptions)).length === 0,
    )
    .map((s) => s.id);

  const metricsSummary = computeProfileCompleteness(steps, values, districtValidationOptions);
  const displayCompleteness =
    save.isPending || dirtyRef.current
      ? metricsSummary.completenessScore
      : (profile.completenessScore ?? metricsSummary.completenessScore);

  const saveState = save.isPending || dirtyRef.current ? "saving" : "saved";

  const handleStepSelect = async (nextIndex: number) => {
    if (nextIndex === step) return;
    if (nextIndex > step) {
      const errs = validateProfileStep(current, latestValuesRef.current, districtValidationOptions);
      if (Object.keys(errs).length > 0) {
        const markTouched: Record<string, boolean> = {};
        for (const f of current.fields) markTouched[f.id] = true;
        setTouched((t) => ({ ...t, ...markTouched }));
        setStepBannerError(
          "Please complete and fix all highlighted required fields before continuing.",
        );
        return;
      }
    }
    setStepBannerError(null);
    await flushNow().catch(() => undefined);
    setStep(nextIndex);
  };

  const handleBack = async () => {
    setStepBannerError(null);
    await flushNow().catch(() => undefined);
    setStep((s) => Math.max(0, s - 1));
  };

  const handleContinue = async () => {
    const errs = validateProfileStep(current, latestValuesRef.current, districtValidationOptions);
    if (Object.keys(errs).length > 0) {
      const markTouched: Record<string, boolean> = {};
      for (const f of current.fields) markTouched[f.id] = true;
      setTouched((t) => ({ ...t, ...markTouched }));
      setStepBannerError(
        "Please complete and fix all highlighted required fields before moving to the next step.",
      );
      return;
    }

    setStepBannerError(null);
    try {
      await flushNow();
      setStep((s) => Math.min(steps.length - 1, s + 1));
    } catch (err: any) {
      setStepBannerError(err?.message || "Failed to save profile step. Please check your inputs.");
    }
  };

  const handleCompleteAndProceed = async () => {
    for (let i = 0; i < steps.length; i++) {
      const errs = validateProfileStep(
        steps[i]!,
        latestValuesRef.current,
        districtValidationOptions,
      );
      if (Object.keys(errs).length > 0) {
        const markTouched: Record<string, boolean> = {};
        for (const f of steps[i]!.fields) markTouched[f.id] = true;
        setTouched((t) => ({ ...t, ...markTouched }));
        setStep(i);
        setStepBannerError(
          `Please complete all required fields in "${steps[i]!.title || steps[i]!.label}" before continuing.`,
        );
        return;
      }
    }

    setStepBannerError(null);
    setIsCompleting(true);
    try {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (assessmentId) {
        dirtyRef.current = false;
        await save.mutateAsync(latestValuesRef.current);
      }
      await navigate({ to: "/arii/orientation" });
    } catch (err: any) {
      setStepBannerError(err?.message || "Failed to save institutional profile.");
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        eyebrow="ARII Context Profile"
        title="Institutional AI Context & Operating Model"
        lede="A 25-parameter baseline. ARII uses this context to calibrate domain required maturity, proportional evidence expectations, and peer group benchmarks."
        meta={
          <div className="flex flex-col items-end gap-1">
            <SaveIndicator state={saveState} {...(profile.updatedAt ? { time: "recently" } : {})} />
            <span
              className="text-xs font-medium text-muted-foreground"
              data-testid="profile-completeness"
            >
              Completeness: {displayCompleteness}% ({metricsSummary.filledTotalCount}/
              {metricsSummary.totalFields} fields)
            </span>
          </div>
        }
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[15rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow mb-3 px-3">Setup Parameters</p>
          <StepList
            steps={steps}
            currentIndex={step}
            completed={completed}
            onSelect={handleStepSelect}
          />
          <div className="mt-6 flex gap-3 rounded-md border border-border bg-card px-4 py-3.5 text-[13px] leading-relaxed text-muted-foreground shadow-card">
            <Info className="mt-0.5 size-4 shrink-0 text-blue" />
            <p>
              Context parameters calibrate the required maturity threshold for your institution.
            </p>
          </div>
        </aside>

        <div className="max-w-3xl">
          <div className="mb-8">
            <p className="eyebrow mb-2">
              Step {step + 1} of {steps.length}
            </p>
            <h2 className="text-2xl text-foreground md:text-3xl">
              {current.label || current.title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{current.description}</p>
          </div>

          {stepBannerError && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-200"
            >
              {stepBannerError}
            </div>
          )}

          <div
            key={current.id}
            className="space-y-10 animate-in fade-in-0 slide-in-from-bottom-1 duration-300"
          >
            {current.fields.map((f) => {
              const fieldError = touched[f.id]
                ? validateProfileField(f, values[f.id], values, districtValidationOptions)
                : null;
              return (
                <ProfileField
                  key={f.id}
                  field={f}
                  value={values[f.id] ?? null}
                  values={values}
                  districtOptions={districtOptions}
                  districtsLoading={f.dependsOn === "IP04" && districtsQuery.isLoading}
                  error={fieldError}
                  onBlur={() => setTouched((t) => ({ ...t, [f.id]: true }))}
                  onChange={(v, validForSave = true) => setFieldValue(f.id, v, validForSave)}
                />
              );
            })}
            {isLast && (
              <Panel
                tone="muted"
                className="px-5 py-4 text-sm leading-relaxed text-muted-foreground"
              >
                Once the ARII profile is saved, proceed to Orientation and the Institutional AI
                Pulse.
              </Panel>
            )}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={handleBack}
              disabled={step === 0 || isCompleting}
              className="text-muted-foreground"
            >
              <ArrowLeft /> Back
            </Button>
            {isLast ? (
              <Button
                type="button"
                size="lg"
                disabled={isCompleting}
                onClick={handleCompleteAndProceed}
                className="h-11 px-6 text-[15px] bg-navy text-white hover:bg-navy-deep"
              >
                {isCompleting ? "Saving Profile…" : "Continue to ARII Orientation"} <ArrowRight />
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                onClick={handleContinue}
                className="h-11 px-6 text-[15px] bg-navy text-white hover:bg-navy-deep"
              >
                Continue <ArrowRight />
              </Button>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

function ProfileField({
  field,
  value,
  values,
  districtOptions,
  districtsLoading,
  error,
  onBlur,
  onChange,
}: {
  field: ProfileFieldDefinition;
  value: ProfileValue;
  values: ProfileValues;
  districtOptions: ChoiceOption[];
  districtsLoading: boolean;
  error: string | null;
  onBlur: () => void;
  onChange: (v: ProfileValue, saveImmediately?: boolean) => void;
}) {
  const opts = resolveFieldOptions(field, values, districtOptions);
  const hint = field.hint ?? field.help;
  const label = (
    <>
      {field.label}
      {!field.required && (
        <span className="ml-2 text-xs font-normal text-muted-foreground">Optional</span>
      )}
    </>
  );

  const errorBlock = error ? (
    <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
      {error}
    </p>
  ) : null;

  switch (field.type) {
    case "text":
      return (
        <Field label={label} hint={hint}>
          <TextInput
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder}
            aria-label={field.label}
            aria-invalid={Boolean(error)}
            className={cn(error && "border-rose-500 focus:ring-rose-500/40")}
            onBlur={onBlur}
            onChange={(e) => onChange(e.target.value)}
          />
          {errorBlock}
        </Field>
      );
    case "number": {
      const bounds = getDefaultNumberBounds(field);
      const displayVal =
        typeof value === "number" && Number.isFinite(value)
          ? String(value)
          : typeof value === "string"
            ? value
            : "";
      return (
        <Field label={label} hint={hint}>
          <TextInput
            type="number"
            inputMode="numeric"
            step={1}
            min={bounds.min}
            {...(bounds.max !== undefined ? { max: bounds.max } : {})}
            value={displayVal}
            placeholder={field.placeholder}
            aria-label={field.label}
            aria-invalid={Boolean(error)}
            className={cn(error && "border-rose-500 focus:ring-rose-500/40")}
            onBlur={onBlur}
            onChange={(e) => {
              const raw = e.target.value.trim();
              if (raw === "") {
                onChange(null, true);
                return;
              }
              const parsed = Number(raw);
              if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
                onChange(raw, false);
                return;
              }
              const inRange =
                parsed >= bounds.min && (bounds.max === undefined || parsed <= bounds.max);
              onChange(parsed, inRange);
            }}
          />
          {errorBlock}
        </Field>
      );
    }
    case "dropdown": {
      const parentVal = field.dependsOn ? values[field.dependsOn] : "ready";
      const hasParent = typeof parentVal === "string" && parentVal.trim().length > 0;
      const disabled = Boolean(field.dependsOn && (!hasParent || districtsLoading));
      const placeholder = field.dependsOn
        ? !hasParent
          ? "Select state first…"
          : districtsLoading
            ? "Loading districts…"
            : opts.length === 0
              ? "No districts available"
              : "Select district…"
        : `Select ${field.label.toLowerCase()}…`;
      return (
        <Field label={label} hint={hint}>
          <SelectField
            options={opts}
            value={typeof value === "string" && value.length > 0 ? value : null}
            placeholder={placeholder}
            ariaLabel={field.label}
            disabled={disabled}
            ariaInvalid={Boolean(error)}
            onChange={(v) => onChange(v)}
          />
          {errorBlock}
        </Field>
      );
    }
    case "single":
      return (
        <Field label={label} hint={hint}>
          <AnswerCardGroup
            options={opts}
            value={typeof value === "string" ? value : null}
            onChange={(v) => onChange(v)}
            columns={2}
            size="compact"
            ariaLabel={field.label}
          />
          {errorBlock}
        </Field>
      );
    case "band":
      return (
        <Field label={label} hint={hint}>
          <SegmentedControl
            options={opts}
            value={typeof value === "string" ? value : null}
            onChange={(v) => onChange(v)}
            ariaLabel={field.label}
          />
          {errorBlock}
        </Field>
      );
    case "multi": {
      const selected = Array.isArray(value) ? value : [];
      return (
        <Field label={label} hint={hint}>
          <div className="flex flex-wrap gap-2" role="group" aria-label={field.label}>
            {opts.map((o) => {
              const on = selected.includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    onChange(on ? selected.filter((s) => s !== o.value) : [...selected, o.value])
                  }
                  className={cn(
                    "cursor-pointer rounded-md border px-3.5 py-2 text-sm font-medium transition-colors",
                    on
                      ? "border-navy bg-navy text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-navy/40",
                  )}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
          {errorBlock}
        </Field>
      );
    }
    case "scale5": {
      const n = typeof value === "number" ? value : null;
      return (
        <Field label={label} hint={hint}>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label={field.label}>
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={n === v}
                  onClick={() => onChange(v)}
                  className={cn(
                    "h-11 cursor-pointer rounded-md border font-serif text-lg transition-colors",
                    n === v
                      ? "border-navy bg-navy text-primary-foreground"
                      : "border-border text-foreground hover:border-navy/40",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
            {field.scaleEnds && (
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>{field.scaleEnds.low}</span>
                <span>{field.scaleEnds.high}</span>
              </div>
            )}
          </div>
          {errorBlock}
        </Field>
      );
    }
    default:
      return null;
  }
}
