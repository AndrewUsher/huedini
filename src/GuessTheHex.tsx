import { Button } from "@/components/glass/button";
import { useState } from "react";
import { randomColor } from "./ColorRange";
import { textColor } from "./color";

const rounds = 5;

function newRound() {
  const choices: string[] = [];
  while (choices.length < 3) {
    let color = randomColor();
    // Resolve collisions even when the random source repeats.
    while (choices.includes(color)) {
      const next = (parseInt(color.slice(1), 16) + 0x555555) % 0x1000000;
      color = "#" + next.toString(16).padStart(6, "0");
    }
    choices.push(color);
  }
  return { choices, answer: choices[Math.floor(Math.random() * choices.length)] };
}

const button =
  "min-h-12 px-5 text-white disabled:cursor-default focus-visible:outline-4 focus-visible:outline-white focus-visible:ring-8 focus-visible:ring-black";

export function GuessTheHex({ onExit }: { onExit: () => void }) {
  const [round, setRound] = useState(newRound);
  const [results, setResults] = useState<{ answer: string; choice: string }[]>([]);
  const [guess, setGuess] = useState<string | null>(null);
  const answered = guess !== null;
  const roundNumber = results.length + (answered ? 0 : 1);
  const finished = results.length === rounds;

  function advance() {
    if (finished) setResults([]);
    setGuess(null);
    setRound(newRound());
  }

  return (
    <main
      style={{ backgroundColor: round.answer, color: textColor(round.answer) }}
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <h1 className="text-4xl">Guess the Hex</h1>
      <p>
        Round {roundNumber} of {rounds}
      </p>
      <p className="text-xl">Which code matches the background?</p>
      <div className="flex flex-col gap-3 sm:flex-row" key={roundNumber}>
        {round.choices.map((color, index) => (
          <Button
            variant="glass"
            type="button"
            key={color}
            autoFocus={index === 0}
            disabled={answered}
            className={button + " font-mono text-xl aria-pressed:underline"}
            aria-pressed={guess === color}
            onClick={() => {
              setGuess(color);
              setResults([...results, { choice: color, answer: round.answer }]);
            }}
          >
            {color}
          </Button>
        ))}
      </div>
      <div role="status" className="min-h-14 text-lg">
        {answered && (
          <p>
            {guess === round.answer ? "Correct!" : "Incorrect."} The answer is {round.answer}.
          </p>
        )}
        {finished && (
          <p>
            Final score {results.filter((item) => item.choice === item.answer).length} of {rounds}
          </p>
        )}
      </div>
      {finished && (
        <section aria-label="Round review">
          {results.every((item) => item.choice === item.answer) ? (
            <p>Perfect score!</p>
          ) : (
            <>
              <h2 className="mb-2 font-semibold">Missed rounds</h2>
              {results.map(
                ({ answer, choice }, i) =>
                  choice !== answer && (
                    <div key={i} className="mb-2">
                      <p>Round {i + 1}</p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <span
                          className="rounded-lg p-2"
                          style={{ backgroundColor: choice, color: textColor(choice) }}
                        >
                          Your pick {choice}
                        </span>
                        <span
                          className="rounded-lg p-2"
                          style={{ backgroundColor: answer, color: textColor(answer) }}
                        >
                          Target {answer}
                        </span>
                      </div>
                    </div>
                  ),
              )}
            </>
          )}
        </section>
      )}
      <div className="min-h-12">
        {answered && (
          <Button variant="glass" type="button" autoFocus className={button} onClick={advance}>
            {finished ? "Play again" : "Next round"}
          </Button>
        )}
      </div>
      <Button
        variant="glass"
        type="button"
        className="min-h-11 cursor-pointer px-4 underline"
        onClick={onExit}
      >
        Exit
      </Button>
    </main>
  );
}
