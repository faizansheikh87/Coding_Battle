export default function Works() {
  return (
    <div className="min-h-screen bg-green-100 p-8 flex justify-center">
      <div className="max-w-3xl w-full bg-white shadow-xl rounded-xl p-8 space-y-8">

        {/* Title */}
        <h1 className="text-3xl font-bold text-green-700">⚔️ Coding Battle – How It Works</h1>

        {/* What is Coding Battle */}
        <section>
          <h2 className="text-xl font-semibold text-green-600">🔥 What is Coding Battle?</h2>
          <p className="text-gray-700 mt-2">
            Coding Battle is a real-time coding competition where two players solve the
            same problem at the same time. Whoever solves it faster, wins the match.
          </p>
        </section>

        {/* Why */}
        <section>
          <h2 className="text-xl font-semibold text-green-600">🎯 Why Coding Battle?</h2>
          <p className="text-gray-700 mt-2">
            It helps improve your DSA skills, thinking speed, and accuracy while competing
            with friends or random players.
          </p>
        </section>

        {/* Steps */}
        <section>
          <h2 className="text-xl font-semibold text-green-600">🧭 Steps to Play</h2>
          <ol className="list-decimal ml-6 text-gray-700 mt-2 space-y-1">
            <li>Open the Coding Battle page.</li>
            <li>Select “Play with Friend” or “Random Match”.</li>
            <li>Both players join the same room.</li>
            <li>A coding problem appears for both players.</li>
            <li>Start coding in the editor.</li>
            <li>Click “Run Testcase” to verify.</li>
            <li>Click “Submit” once all testcases pass.</li>
            <li>First correct submission wins 🎉</li>
          </ol>
        </section>

        {/* Rules */}
        <section>
          <h2 className="text-xl font-semibold text-green-600">📌 Rules</h2>
          <ul className="list-disc ml-6 text-gray-700 mt-2 space-y-1">
            <li>Both players get the same question.</li>
            <li>No page reload allowed (auto lose).</li>
            <li>No switching tabs (auto lose).</li>
            <li>First correct submission wins.</li>
            <li>No penalty for wrong submissions.</li>
          </ul>
        </section>

        {/* Final Note */}
        <section>
          <h2 className="text-xl font-semibold text-green-600">✔ Ready?</h2>
          <p className="text-gray-700 mt-2">
            You’re now ready to enter the battle. Challenge friends, solve fast, and win!
          </p>
        </section>

      </div>
    </div>
  );
}
