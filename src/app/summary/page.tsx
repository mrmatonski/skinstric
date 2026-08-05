"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import { BackButton, FooterNav } from "@/components/NavButtons";
import {
  processDemographicData,
  type DemographicData,
  type RawDemographicPayload,
} from "@/lib/demographics";
import { getLocalItem, setLocalItem, STORAGE_KEYS } from "@/lib/storage";

type TabKey = "race" | "age" | "sex";
type Corrections = Partial<Record<TabKey, string>>;

function subscribe(onStoreChange: () => void) {
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener("skinstric-demographics", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("skinstric-demographics", handler);
  };
}

function getSnapshot() {
  return JSON.stringify({
    data: getLocalItem(STORAGE_KEYS.demographicData),
    corrections: getLocalItem(STORAGE_KEYS.demographicCorrections),
  });
}

function getServerSnapshot() {
  return JSON.stringify({ data: null, corrections: null });
}

function parseStored(raw: string | null): DemographicData | null {
  if (!raw) return null;
  try {
    return processDemographicData(JSON.parse(raw) as RawDemographicPayload);
  } catch {
    return null;
  }
}

function parseCorrections(raw: string | null): Corrections {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Corrections;
  } catch {
    return {};
  }
}

function applyCorrections(
  base: DemographicData,
  corrections: Corrections,
): DemographicData {
  const next: DemographicData = {
    race: { ...base.race },
    age: { ...base.age },
    sex: { ...base.sex },
  };
  (["race", "age", "sex"] as TabKey[]).forEach((key) => {
    const name = corrections[key];
    if (!name) return;
    const option = base[key].options.find((o) => o.name === name);
    if (!option) return;
    next[key] = {
      ...base[key],
      prediction: option.name,
      confidence: option.confidence,
    };
  });
  return next;
}

export default function SummaryPage() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const parsed = useMemo(() => {
    const { data, corrections } = JSON.parse(snapshot) as {
      data: string | null;
      corrections: string | null;
    };
    return {
      base: parseStored(data),
      corrections: parseCorrections(corrections),
    };
  }, [snapshot]);

  const [localCorrections, setLocalCorrections] = useState<Corrections | null>(
    null,
  );
  const [active, setActive] = useState<TabKey>("race");

  const corrections = localCorrections ?? parsed.corrections;
  const data = parsed.base ? applyCorrections(parsed.base, corrections) : null;
  const current = data?.[active];

  function selectOption(tab: TabKey, name: string) {
    setLocalCorrections((prev) => {
      const next = { ...(prev ?? parsed.corrections), [tab]: name };
      setLocalItem(STORAGE_KEYS.demographicCorrections, JSON.stringify(next));
      window.dispatchEvent(new Event("skinstric-demographics"));
      return next;
    });
  }

  function resetCorrections() {
    setLocalCorrections({});
    setLocalItem(STORAGE_KEYS.demographicCorrections, JSON.stringify({}));
    window.dispatchEvent(new Event("skinstric-demographics"));
  }

  function confirmCorrections() {
    setLocalItem(STORAGE_KEYS.demographicCorrections, JSON.stringify(corrections));
    window.dispatchEvent(new Event("skinstric-demographics"));
  }

  return (
    <div className="relative min-h-[90vh] bg-white">
      <div className="absolute top-16 left-9 z-10 text-left">
        <p className="text-xs font-semibold tracking-wide">A.I. ANALYSIS</p>
        <h2 className="mt-2 text-[40px] leading-none font-normal tracking-tighter uppercase sm:text-[56px] md:text-[72px]">
          DEMOGRAPHICS
        </h2>
        <p className="mt-3 text-xs tracking-wide text-gray-500 uppercase">
          PREDICTED RACE &amp; AGE
        </p>
      </div>

      {!data && (
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-lg font-semibold">No analysis data found</p>
          <p className="text-sm text-gray-500">
            Upload an image or take a photo to generate demographics.
          </p>
          <Link
            href="/result"
            className="mt-4 bg-[#1A1B1C] px-6 py-2 text-sm text-white hover:bg-black"
          >
            Go to Upload
          </Link>
        </div>
      )}

      {data && current && (
        <div className="mx-auto flex min-h-[75vh] max-w-6xl flex-col gap-4 px-6 pt-48 pb-28 md:flex-row md:items-stretch md:justify-between md:gap-3 md:pt-44 md:px-9">
          <div className="flex w-full flex-col gap-1.5 md:w-[220px]">
            {(["race", "age", "sex"] as TabKey[]).map((key) => {
              const selected = active === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActive(key)}
                  className={`px-4 py-4 text-left transition-colors ${
                    selected
                      ? "bg-[#1A1B1C] text-white"
                      : "bg-[#F3F3F4] text-[#1A1B1C] hover:bg-gray-200"
                  }`}
                >
                  <p className="text-base font-semibold capitalize">
                    {data[key].prediction}
                    {key === "age" ? " y.o." : ""}
                  </p>
                  <h4 className="mt-1 text-sm font-semibold tracking-wide uppercase opacity-80">
                    {key}
                  </h4>
                </button>
              );
            })}
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center bg-[#F3F3F4] px-4 py-10">
            <p className="mb-6 w-full text-left text-[40px] leading-none font-normal tracking-tight md:absolute md:top-6 md:left-6 md:mb-0">
              {active === "age"
                ? `${current.prediction} y.o.`
                : current.prediction}
            </p>
            <div className="relative mt-8 aspect-square w-full max-w-[280px] md:mt-16">
              <CircularProgressbar
                value={current.confidence}
                strokeWidth={1.7}
                styles={buildStyles({
                  pathColor: "#1A1B1C",
                  trailColor: "#D1D5DB",
                  textColor: "#1A1B1C",
                })}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-4xl font-normal">{current.confidence}%</p>
              </div>
            </div>
            <p className="mt-8 text-center text-sm text-gray-500 md:hidden">
              If A.I. estimate is wrong, select the correct one.
            </p>
          </div>

          <div className="w-full bg-[#F3F3F4] md:w-[300px]">
            <div className="flex items-center justify-between px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              <span>{active}</span>
              <span>A.I. CONFIDENCE</span>
            </div>
            <div>
              {current.options.map((option) => {
                const isActive = option.name === current.prediction;
                return (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => selectOption(active, option.name)}
                    className={`flex h-[48px] w-full items-center justify-between px-4 text-left transition-colors ${
                      isActive
                        ? "bg-[#1A1B1C] text-white"
                        : "bg-transparent text-[#1A1B1C] hover:bg-gray-200"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Image
                        src={
                          isActive
                            ? "/images/radio-active.png"
                            : "/images/radio.png"
                        }
                        alt=""
                        width={12}
                        height={12}
                        className={isActive ? "brightness-0 invert" : ""}
                      />
                      <span className="text-sm font-semibold">{option.name}</span>
                    </span>
                    <span className="text-base leading-6 font-normal tracking-tight">
                      {option.confidence}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <FooterNav>
        <BackButton href="/select" />
        <p className="pointer-events-none text-center text-sm text-gray-500">
          If A.I. estimate is wrong, select the correct one.
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={resetCorrections}
            className="border border-[#1A1B1C] bg-white px-6 py-2 text-sm font-semibold tracking-wide text-[#1A1B1C] uppercase hover:bg-gray-100"
          >
            RESET
          </button>
          <button
            type="button"
            onClick={confirmCorrections}
            className="border border-[#1A1B1C] bg-[#1A1B1C] px-6 py-2 text-sm font-semibold tracking-wide text-white uppercase hover:bg-black"
          >
            CONFIRM
          </button>
        </div>
      </FooterNav>
    </div>
  );
}
