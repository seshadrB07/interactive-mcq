import { useMemo, useState } from "react";
import { weeks } from "./data";

type Answers = Record<string, number>; // key `${week}-${q}` -> chosen option

export default function App() {
  const [week, setWeek] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const current = weeks[week];

  const stats = (w: number) => {
    let answered = 0;
    let correct = 0;
    weeks[w].questions.forEach((q, i) => {
      const a = answers[`${w}-${i}`];
      if (a !== undefined) {
        answered++;
        if (a === q.a) correct++;
      }
    });
    return { answered, correct, total: weeks[w].questions.length };
  };

  const s = useMemo(() => stats(week), [answers, week]);
  const overall = useMemo(() => {
    let c = 0, t = 0, a = 0;
    weeks.forEach((_, i) => {
      const x = stats(i);
      c += x.correct; t += x.total; a += x.answered;
    });
    return { c, t, a };
  }, [answers]);

  const choose = (qi: number, oi: number) => {
    const key = `${week}-${qi}`;
    if (answers[key] !== undefined) return;
    setAnswers((p) => ({ ...p, [key]: oi }));
  };

  const resetWeek = () =>
    setAnswers((p) => {
      const n = { ...p };
      Object.keys(n).forEach((k) => k.startsWith(`${week}-`) && delete n[k]);
      return n;
    });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-gradient-to-r from-indigo-700 to-blue-600 text-white">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Swayam Assessment Quiz</h1>
          <p className="text-indigo-100 text-sm mt-1">
            Pick an option — see instantly if you're right or wrong.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-1.5 text-sm">
            Overall score: <b>{overall.c}</b> / {overall.t}
            <span className="opacity-70">({overall.a} answered)</span>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-10 bg-white border-b shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto">
          {weeks.map((w, i) => {
            const st = stats(i);
            const active = i === week;
            return (
              <button
                key={w.title}
                onClick={() => setWeek(i)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {w.title}
                {st.answered > 0 && (
                  <span className={`ml-2 text-xs ${active ? "text-indigo-100" : "text-slate-400"}`}>
                    {st.correct}/{st.total}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="text-xl font-bold">{current.title} Assessment</h2>
          <div className="flex items-center gap-3 text-sm">
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-medium">
              Score: {s.correct}/{s.total}
            </span>
            <button
              onClick={resetWeek}
              className="px-3 py-1 rounded-full border border-slate-300 hover:bg-slate-100"
            >
              Reset week
            </button>
          </div>
        </div>

        <div className="h-2 bg-slate-200 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-indigo-500 transition-all"
            style={{ width: `${(s.answered / s.total) * 100}%` }}
          />
        </div>

        <div className="space-y-5">
          {current.questions.map((q, qi) => {
            const chosen = answers[`${week}-${qi}`];
            const done = chosen !== undefined;
            const isCorrect = done && chosen === q.a;
            return (
              <section
                key={qi}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
              >
                <div className="flex justify-between gap-4">
                  <h3 className="font-semibold leading-snug">
                    <span className="text-indigo-600 mr-1">{qi + 1}.</span> {q.q}
                  </h3>
                  <span className="text-xs text-slate-500 whitespace-nowrap">1 Point</span>
                </div>

                <ul className="mt-4 space-y-2">
                  {q.o.map((opt, oi) => {
                    let cls = "border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 cursor-pointer";
                    let mark = "";
                    if (done) {
                      cls = "border-slate-200 cursor-default opacity-70";
                      if (oi === q.a) {
                        cls = "border-emerald-500 bg-emerald-50 text-emerald-900 font-medium";
                        mark = "✓";
                      } else if (oi === chosen) {
                        cls = "border-red-500 bg-red-50 text-red-900 font-medium";
                        mark = "✗";
                      }
                    }
                    return (
                      <li key={oi}>
                        <button
                          onClick={() => choose(qi, oi)}
                          disabled={done}
                          className={`w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-lg border transition ${cls}`}
                        >
                          <span className="w-6 h-6 shrink-0 rounded-full border border-current flex items-center justify-center text-xs">
                            {mark || String.fromCharCode(65 + oi)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {done && (
                  <div className="mt-4 flex flex-wrap gap-2 text-sm">
                    <span
                      className={`px-3 py-1 rounded-full border font-medium ${
                        isCorrect
                          ? "border-emerald-500 text-emerald-700 bg-emerald-50"
                          : "border-red-500 text-red-700 bg-red-50"
                      }`}
                    >
                      {isCorrect ? "✅ Correct! Score: 1" : "❌ Wrong! Score: 0"}
                    </span>
                    {!isCorrect && (
                      <span className="px-3 py-1 rounded-full border border-emerald-500 text-emerald-700 bg-white">
                        Correct answer: <b>{q.o[q.a]}</b>
                      </span>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div className="flex justify-between mt-8">
          <button
            disabled={week === 0}
            onClick={() => { setWeek(week - 1); window.scrollTo(0, 0); }}
            className="px-4 py-2 rounded-lg border bg-white disabled:opacity-40"
          >
            ← Previous
          </button>
          <button
            disabled={week === weeks.length - 1}
            onClick={() => { setWeek(week + 1); window.scrollTo(0, 0); }}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-40"
          >
            Next week →
          </button>
        </div>
      </main>
    </div>
  );
}
