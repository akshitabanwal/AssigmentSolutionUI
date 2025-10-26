// AssignmentUI.jsx
import React, { useEffect, useRef, useState } from "react";

/**
 * Single-file React component implementing:
 * - Tab widget with sliding indicator
 * - Scrollable tab content (scrollbar only here)
 * - Gallery carousel showing 3 images on desktop
 * - Left/Right arrows to slide images (smooth)
 * - + ADD IMAGE uploads and inserts at beginning
 * - Click-anywhere 0.3s highlight effect on interactive controls
 *
 * Requires Tailwind CSS in the project.
 */

const INITIAL_IMAGES = [
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=80&auto=format&fit=crop",
];

export default function AssignmentUI() {
  const tabs = ["About Me", "Experiences", "Recommended"];
  const [activeTab, setActiveTab] = useState("Recommended");
  const [images, setImages] = useState(INITIAL_IMAGES);
  const [startIndex, setStartIndex] = useState(0); // index of left-most visible image
  const [visibleCount, setVisibleCount] = useState(3);
  const [highlight, setHighlight] = useState(false);
  const fileInputRef = useRef(null);

  // refs for the tab sliding pill
  const tabRefs = useRef([]);
  const pillRef = useRef(null);
  const tabsContainerRef = useRef(null);

  // update visibleCount based on width
  useEffect(() => {
    function updateCount() {
      const w = window.innerWidth;
      // desktop >= 1024 -> 3, tablet >= 640 -> 2, mobile -> 1
      if (w >= 1024) setVisibleCount(3);
      else if (w >= 640) setVisibleCount(2);
      else setVisibleCount(1);
    }
    updateCount();
    window.addEventListener("resize", updateCount);
    return () => window.removeEventListener("resize", updateCount);
  }, []);

  // clamp startIndex when images or visibleCount changes
  useEffect(() => {
    const maxStart = Math.max(0, images.length - visibleCount);
    setStartIndex((s) => Math.min(s, maxStart));
  }, [images, visibleCount]);

  // click-anywhere highlight flash (0.3s)
  useEffect(() => {
    function onDocClick() {
      setHighlight(true);
      setTimeout(() => setHighlight(false), 300);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  // update sliding pill position when active tab or layout changes
  useEffect(() => {
    function updatePill() {
      const idx = tabs.indexOf(activeTab);
      const node = tabRefs.current[idx];
      const pill = pillRef.current;
      const container = tabsContainerRef.current;
      if (!node || !pill || !container) return;
      const nodeRect = node.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const left = nodeRect.left - containerRect.left;
      pill.style.transform = `translateX(${left}px)`;
      pill.style.width = `${nodeRect.width}px`;
    }
    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [activeTab, tabs]);

  // carousel controls
  const maxStartIndex = Math.max(0, images.length - visibleCount);

  function next() {
    setStartIndex((s) => {
      const nextS = Math.min(s + 1, maxStartIndex);
      return nextS;
    });
  }
  function prev() {
    setStartIndex((s) => {
      const nextS = Math.max(s - 1, 0);
      return nextS;
    });
  }

  // upload handler - insert at beginning
  function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImages((prev) => [url, ...prev]);
    // reset start index so new image is visible at left
    setStartIndex(0);
    // clear value to allow re-upload of same file later
    e.target.value = "";
  }

  // compute transform for carousel track
  // each item is 100 / visibleCount percent of container width
  const itemPercent = 100 / visibleCount;
  // translate = - (startIndex * itemPercent) %
  const translateX = -(startIndex * itemPercent);

  // helpers for UI states
  const blueHighlightClass = highlight ? "ring-2 ring-blue-300/70" : "";
  const interactiveBase =
    "transition-all duration-200 outline-none focus:outline-none";

  return (
    <div className="min-h-screen bg-[#0f1112] text-gray-200 flex justify-center p-6 md:p-10">
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Left side intentionally empty (for larger screens only) */}
        <div className="hidden md:block" />

        {/* Right side widgets */}
        <div className="flex flex-col gap-10">
          {/* Tabs Widget */}
          <div className="bg-[#2b2f33] p-6 rounded-2xl shadow-xl border border-[#23272a]">
            <div className="flex items-start gap-3">
              {/* left icon */}
              <div className="w-7 h-7 bg-[#23272a] rounded-md flex items-center justify-center text-xs text-gray-400 mr-1">
                ?
              </div>

              <div className="w-full">
                {/* tab row */}
                <div
                  ref={tabsContainerRef}
                  className="relative flex items-center gap-3 px-1 py-1"
                >
                  {/* sliding pill */}
                  <div
                    ref={pillRef}
                    className="absolute left-0 top-0 h-full bg-black/60 rounded-full shadow-inner transition-transform duration-300 pointer-events-none"
                    style={{ width: "0px", transform: "translateX(0px)" }}
                  />
                  <div className="relative z-10 flex gap-3">
                    {tabs.map((t, idx) => {
                      const active = activeTab === t;
                      return (
                        <button
                          key={t}
                          ref={(el) => (tabRefs.current[idx] = el)}
                          onClick={(ev) => {
                            ev.stopPropagation(); // avoid double triggering global click logic issues
                            setActiveTab(t);
                          }}
                          className={`${interactiveBase} px-5 py-2 rounded-full text-sm font-medium ${
                            active
                              ? "text-white"
                              : "text-gray-400 hover:text-white"
                          } ${blueHighlightClass}`}
                          aria-pressed={active}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>

                  {/* right helper icon */}
                  <div className="ml-auto w-6 h-6 bg-[#2a2d30] rounded-md flex items-center justify-center text-xs text-gray-400">
                    !
                  </div>
                </div>

                {/* content box (this has the scrollbar) */}
                <div className="mt-6 bg-[#222629] rounded-xl p-6 h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600">
                  <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                    {activeTab === "About Me" && (
                      <>
                        <strong className="block mb-2">Hello!</strong> I'm Dave,
                        your sales rep here from Salesforce. I’ve been working
                        at this awesome company for 3 years now.
                        <br />
                        <br />
                        I was born and raised in Albany, NY & have been living
                        in Santa Carla for the past 10 years with my wife
                        Tiffany and my 4-year-old twin daughters – Emma and
                        Ella. Both of them are just starting school, so my
                        calendar is usually blocked between 9–10 AM.
                      </>
                    )}
                    {activeTab === "Experiences" && (
                      <>
                        <strong className="block mb-2">Experiences</strong>
                        - 3 years at Salesforce as a Sales Rep.
                        <br />
                        - Worked on CRM integrations and deployment pipelines.
                        <br />
                        - Led a small team for customer success projects.
                      </>
                    )}
                    {activeTab === "Recommended" && (
                      <>
                        <strong className="block mb-2">Recommended</strong>
                        Here are some recommended settings and daily practices I
                        use to keep my calendar clear and productivity high.
                        <br />
                        <br />
                        (This is placeholder — replace with real recommended
                        content.)
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Gallery Widget */}
          <div className="bg-[#2b2f33] p-6 rounded-2xl shadow-xl border border-[#23272a]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 bg-[#23272a] rounded-md flex items-center justify-center text-xs text-gray-400">
                  ?
                </div>
                <div
                  className={`px-4 py-2 rounded-full bg-black/60 text-white ${blueHighlightClass}`}
                >
                  Gallery
                </div>
              </div>

            {/* controls */}
              <div className="flex items-center gap-3">
                {/* hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className={`${interactiveBase} px-4 py-2 rounded-full bg-[#3b3f44] text-sm hover:bg-[#4a4f55] ${blueHighlightClass}`}
                >
                  + ADD IMAGE
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prev();
                    }}
                    className={`${interactiveBase} w-10 h-10 rounded-full bg-[#23272a] flex items-center justify-center ${blueHighlightClass}`}
                    aria-label="Previous images"
                  >
                    ◀
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      next();
                    }}
                    className={`${interactiveBase} w-10 h-10 rounded-full bg-[#23272a] flex items-center justify-center ${blueHighlightClass}`}
                    aria-label="Next images"
                  >
                    ▶
                  </button>
                </div>
              </div>
            </div>

            {/* carousel area - hide scrollbar */}
            <div className="mt-6 overflow-hidden">
              <div
                className="relative"
                style={{
                  // aspect ratio controlled by item height; leaving flexible
                }}
              >
                {/* track */}
                <div
                  className="flex transition-transform duration-400 ease-in-out"
                  style={{
                    width: `${(images.length * 100) / visibleCount}%`,
                    transform: `translateX(${translateX}%)`,
                  }}
                >
                  {images.map((src, idx) => (
                    <div
                      key={src + idx}
                      className="px-2"
                      style={{ width: `${itemPercent}%`, boxSizing: "border-box" }}
                    >
                      <div className="rounded-xl overflow-hidden transform transition-transform duration-200 hover:scale-[1.02]">
                        {/* images cover */}
                        <img
                          src={src}
                          alt={`img-${idx}`}
                          className="w-full h-36 sm:h-44 object-cover block"
                          draggable={false}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* small pagination / indicator */}
            <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
              <div>
                {Math.min(images.length, visibleCount)} of {images.length} visible
              </div>
              <div className="text-right">
                {startIndex + 1} - {Math.min(startIndex + visibleCount, images.length)} / {images.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
