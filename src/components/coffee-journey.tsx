import Image from "next/image";
import { CoffeeMotion } from "./coffee-motion";

const stages = [
  {
    key: "beans",
    title: "دانه‌های برگزیده",
    description: "دانه‌های برشتهٔ قهوه را با دقت انتخاب می‌کنیم.",
  },
  {
    key: "ground",
    title: "تازه آسیاب‌شده",
    description: "دانه‌ها درست پیش از دم‌آوری آسیاب می‌شوند.",
  },
  {
    key: "brew",
    title: "عصاره‌گیری با دقت",
    description: "اسپرسو با جریان آرام و کرمای طلایی عصاره‌گیری می‌شود.",
  },
  {
    key: "serve",
    title: "آماده برای شما",
    description: "قهوه در فنجان با فوم شیر و طرح لاته سرو می‌شود.",
  },
] as const;

export function CoffeeJourney() {
  return (
    <section
      id="coffee-journey"
      className="coffee-journey"
      aria-labelledby="coffee-journey-title"
    >
      <h2 id="coffee-journey-title" className="sr-only">
        از دانه تا فنجان
      </h2>
      <ol className="sr-only">
        {stages.map(({ key, title, description }) => (
          <li key={key}>
            {title}. {description}
          </li>
        ))}
      </ol>
      <CoffeeMotion>
        <div className="coffee-sticky" aria-hidden="true">
          {stages.map(({ key, title }) => (
            <div
              key={key}
              className={`coffee-frame coffee-frame--${key}`}
              data-coffee-frame={key}
            >
              <div className="coffee-frame-photo" data-coffee-photo>
                <Image
                  src={`/images/journey-${key}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 512px) 512px, 100vw"
                />
              </div>
              <div className="coffee-effects">
                {key === "beans" &&
                  [1, 2, 3].map((bean) => <span key={bean} data-coffee-bean />)}
                {key === "ground" &&
                  [1, 2, 3, 4, 5, 6].map((seed) => (
                    <span key={seed} data-coffee-dust />
                  ))}
                {key === "brew" && <span data-coffee-pour />}
                {key === "serve" && <span data-coffee-glow />}
              </div>
              <p className="coffee-caption">{title}</p>
            </div>
          ))}
          <span className="coffee-progress">
            <span data-coffee-progress />
          </span>
        </div>
      </CoffeeMotion>
    </section>
  );
}
