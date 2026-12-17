import React, { useState, useRef, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
  CalendarDays,
  Zap,
  MapPin,
  Instagram,
  ShoppingBag,
  Heart,
  Music2,
  ArrowDownRight,
  Facebook,
  ArrowUp,
} from "lucide-react";
import Sound from "./Sound";
import "@fontsource/anton/latin-400.css";
import "@fontsource/permanent-marker/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-700.css";
import "./style.css";
import { itens, links, slides, gallery, whatsapp } from "./config";
gsap.registerPlugin(ScrollTrigger);

const layers = [
  "Brioche",
  "Alface e cebola",
  "Smash e cheddar",
  "Smash e bacon",
  "Pão e molho",
];
function Stack() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      {
        mobile: "(max-width: 720px)",
        desktop: "(min-width: 721px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        if (ctx.conditions?.reduce) return;
        const scene = ref.current!;
        const parts = scene.querySelectorAll<HTMLElement>(".part");
        const labels = scene.querySelectorAll(".label");
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: () =>
              "+=" + innerHeight * (ctx.conditions?.mobile ? 1.35 : 2.25),
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        const closed = (i: number) =>
          Number(parts[i].dataset.shift) * parts[i].parentElement!.clientWidth;
        timeline
          .fromTo(
            parts,
            { y: closed },
            { y: 0, duration: 1, ease: "power1.inOut" },
            0,
          )
          .fromTo(
            labels,
            { autoAlpha: 0 },
            { autoAlpha: 1, stagger: 0.09, duration: 0.17 },
            0.54,
          )
          .to(labels, { autoAlpha: 0, duration: 0.22 }, 1.45)
          .to(parts, { y: closed, duration: 1, ease: "power1.inOut" }, 1.6);
      },
    );
    return () => media.revert();
  }, []);
  return (
    <section ref={ref} id="camadas">
      <h2>Camada por camada</h2>
      <div className="stack">
        {layers.map((name, i) => (
          <div
            key={name}
            className="part"
            data-shift={[0.32, 0.142, -0.065, -0.23, -0.4][i]}
            style={{ zIndex: 5 - i }}
          >
            <img src={"./layer" + i + ".webp"} alt="" />
            <span className="label">{name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
const forms = {
  "Reservar mesa": ["Nome", "Data", "Horário", "Pessoas", "Observações"],
  Franquia: ["Nome", "Cidade", "Telefone", "Investimento disponível"],
  Contato: ["Nome", "Telefone", "E-mail", "Assunto", "Mensagem"],
  Eventos: ["Nome", "Data", "Pessoas", "Tipo de evento", "Observações"],
};
type FormName = keyof typeof forms;
type Panel = FormName | "Galeria" | "Lanche";
const types: Record<string, string> = {
  Data: "date",
  Horário: "time",
  Pessoas: "number",
  Telefone: "tel",
  "E-mail": "email",
};
const localNow = () =>
  new Date().toLocaleString("sv-SE", { timeZone: "America/Sao_Paulo" });
function RequestForm({ title }: { title: FormName }) {
  const [error, setError] = useState("");
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const entries = new FormData(e.currentTarget);
    const date = String(entries.get("Data") || "");
    const time = String(entries.get("Horário") || "");
    if (date && time) {
      const day = new Date(date + "T12:00").getDay();
      if (date + " " + time <= localNow().slice(0, 16))
        return setError("Escolha uma data e um horário futuros.");
      if (
        time < (day === 0 || day === 6 ? "12:00" : "11:30") ||
        (time >= "23:30" && day !== 5 && day !== 6)
      )
        return setError(
          "Escolha um horário dentro do funcionamento da casa. Para horários após meia-noite, consulte a equipe.",
        );
    }
    const text = forms[title]
      .map((key) => {
        const value = String(entries.get(key) || "").trim();
        return value
          ? key +
              ": " +
              (key === "Data" ? value.split("-").reverse().join("/") : value)
          : "";
      })
      .filter(Boolean)
      .join("\n");
    setError("");
    window.open(
      whatsapp("Olá, BlackRock! " + title + "\n" + text),
      "_blank",
      "noopener,noreferrer",
    );
  }
  return (
    <>
      <h2>{title}</h2>
      {title === "Reservar mesa" && (
        <>
          <a
            className="primary"
            href={links.Reserva}
            target="_blank"
            rel="noreferrer"
          >
            Consultar mesas na Tagme <ArrowUpRight />
          </a>
          <h3>Ou solicite pelo WhatsApp</h3>
          <small>
            Seg–qui 11h30–23h30 · Sex 11h30–00h30 · Sáb 12h–00h30 · Dom
            12h–23h30
          </small>
        </>
      )}
      <form onSubmit={submit} onChange={() => setError("")}>
        {forms[title].map((key) => (
          <label key={key}>
            {key}
            {key === "Observações" ? " (opcional)" : ""}
            <input
              name={key}
              type={types[key] || "text"}
              required={key !== "Observações"}
              min={
                key === "Data"
                  ? localNow().slice(0, 10)
                  : key === "Pessoas"
                    ? 1
                    : undefined
              }
              pattern={types[key] ? undefined : ".*\\S.*"}
            />
          </label>
        ))}
        {error && <p role="alert">{error}</p>}
        <button className="primary">
          Continuar no WhatsApp <ArrowUpRight />
        </button>
        <small>
          Você revisa a mensagem antes de enviar.{" "}
          {title === "Reservar mesa" &&
            "A reserva depende da confirmação da casa."}
        </small>
      </form>
    </>
  );
}
function App() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const [menu, toggle] = useState(false);
  const [slide, change] = useState(0);
  const [category, filter] = useState("Burgers");
  const [photo, show] = useState(0);
  const [dish, choose] = useState(itens[0]);
  const [likes, save] = useState<string[]>([]);
  const [favoriteOnly, only] = useState(false);
  const touch = useRef(0);
  const current = slides[slide];
  const open = (name: Panel) => {
    toggle(false);
    setPanel(name);
    modal.current?.showModal();
  };
  const reserve = () => open("Reservar mesa");
  const next = (n: number) =>
    change((i) => (i + n + slides.length) % slides.length);
  const move = (n: number) =>
    show((i) => (i + n + gallery.length) % gallery.length);
  const list = itens.filter((i) =>
    favoriteOnly ? likes.includes(i[1]) : i[0] === category,
  );
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils
        .toArray<HTMLElement>(".reveal")
        .forEach((el) =>
          gsap.from(el, {
            opacity: 0,
            y: 36,
            duration: 0.7,
            scrollTrigger: { trigger: el, start: "top 97%", once: true },
          }),
        );
    });
    return () => ctx.revert();
  }, []);
  return (
    <>
      <header>
        <a href="#inicio" aria-label="Início">
          <img src="./logo-white.webp" alt="BlackRock Burger & Beer" />
        </a>
        <nav className={menu ? "open" : ""} onClick={() => toggle(false)}>
          <a href="#cardapio">Cardápio</a>
          <a href="#casa">A casa</a>
          <a href="#shows">Música ao vivo</a>
          <a href="#contato">Contato</a>
        </nav>
        <Sound />
        <button className="primary" onClick={reserve}>
          <CalendarDays size={18} />
          Reservar mesa
        </button>
        <button
          className="toggle"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <section
        id="inicio"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(d) > 65) next(d < 0 ? 1 : -1);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") next(-1);
          if (e.key === "ArrowRight") next(1);
        }}
      >
        {slides.map((s, i) => (
          <img
            key={s[0]}
            className={"cover " + (slide === i ? "active" : "")}
            src={"./hero" + i + ".webp"}
            alt=""
          />
        ))}
        <div className="caption" key={slide} aria-live="polite">
          <span className="tag">
            <Zap fill="currentColor" size={17} /> BlackRock Burger & Beer
          </span>
          <h1>
            {current[0]}
            <br />
            <em>{current[1]}</em>
          </h1>
          <p>{current[2]}</p>
          <div className="actions">
            <a
              className="primary"
              href="#cardapio"
              onClick={() => {
                filter(current[3]);
                only(false);
              }}
            >
              Ver cardápio <ArrowRight size={19} />
            </a>
            <a
              className="outline"
              href={links.delivery}
              target="_blank"
              rel="noreferrer"
            >
              <ShoppingBag size={17} />
              Pedir delivery
            </a>
          </div>
        </div>
        <div className="rail">
          <a href="#camadas">
            <ArrowDown size={18} /> Explorar
          </a>
          <div className="steps">
            {slides.map((s, i) => (
              <button
                key={i}
                aria-pressed={slide === i}
                onClick={() => change(i)}
              >
                {s[3]}
              </button>
            ))}
          </div>
          <div className="arrows">
            <button aria-label="Anterior" onClick={() => next(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Próximo" onClick={() => next(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <Stack />
      <section id="cardapio" className="paper">
        <div className="row">
          <h2>Cardápio</h2>
          <a href={links.Cardápio} target="_blank" rel="noreferrer">
            Menu completo e preços <ArrowUpRight />
          </a>
        </div>
        <div className="filters">
          {[...new Set(itens.map((i) => i[0]))].map((c) => (
            <button
              key={c}
              aria-pressed={!favoriteOnly && category === c}
              onClick={() => {
                filter(c);
                only(false);
              }}
            >
              {c}
            </button>
          ))}
          <button
            aria-pressed={favoriteOnly}
            onClick={() => only(!favoriteOnly)}
          >
            <Heart size={16} /> Favoritos ({likes.length})
          </button>
        </div>
        <div className="cards">
          {list.map((i) => (
            <article key={i[1]}>
              <button
                className="card"
                onClick={() => {
                  choose(i);
                  open("Lanche");
                }}
              >
                <img src={"./" + i[3] + ".webp"} alt="" />
                <h3>
                  {i[1]} <ArrowUpRight />
                </h3>
                <span>{i[2]}</span>
              </button>
              <button
                className="heart"
                aria-label={"Favoritar " + i[1]}
                aria-pressed={likes.includes(i[1])}
                onClick={() =>
                  save(
                    likes.includes(i[1])
                      ? likes.filter((n) => n !== i[1])
                      : [...likes, i[1]],
                  )
                }
              >
                <Heart
                  size={20}
                  fill={likes.includes(i[1]) ? "currentColor" : "none"}
                />
              </button>
            </article>
          ))}
        </div>
        {!list.length && (
          <p>Toque no coração dos pratos para reuni-los aqui.</p>
        )}
        <p>
          Seleção ilustrativa com fotos da casa. Consulte o menu oficial para
          ver receitas, preços e disponibilidade.
        </p>
      </section>
      <section id="casa" className="split reveal">
        <img src="./header-bg.webp" alt="BlackRock em frente ao Bosque Maia" />
        <div>
          <span className="tag">
            <MapPin size={17} /> Guarulhos • SP
          </span>
          <h2>A casa</h2>
          <p>
            Na Avenida Paulo Faccini, de frente para o Bosque Maia, escolha
            entre o deck e o salão climatizado. Tem espaço kids, valet e um
            salão para aniversários e eventos.
          </p>
          <div className="actions">
            <button className="primary" onClick={reserve}>
              Reservar mesa
            </button>
            <button onClick={() => open("Eventos")}>
              Planejar evento <ArrowUpRight />
            </button>
          </div>
        </div>
      </section>
      <section id="shows" className="split reveal">
        <div>
          <span className="tag">
            <Music2 />
            No palco
          </span>
          <h2>Rock ao vivo</h2>
          <p>
            Confira no Instagram quem toca na casa e os horários dos próximos
            shows. Para comemorar com a turma, consulte a equipe sobre as mesas
            disponíveis.
          </p>
          <a
            className="outline"
            href={links.instagram}
            target="_blank"
            rel="noreferrer"
          >
            <Instagram size={18} />
            Ver programação
          </a>
        </div>
        <img src="./home1-about.webp" alt="Letreiro neon BlackRock" />
      </section>
      <div className="gallery">
        {gallery.map(([file, name], i) => (
          <button
            key={file}
            onClick={() => {
              show(i);
              open("Galeria");
            }}
          >
            <img src={"./" + file + ".webp"} alt={name} />
          </button>
        ))}
      </div>
      <footer id="contato">
        <div>
          <h3>Como chegar</h3>
          <p>
            Av. Paulo Faccini, 2003
            <br />
            Maia, Guarulhos – SP
          </p>
          <div className="actions">
            <a href={links.mapa}>Mapa ↗</a>
            <a href={links.waze}>Waze ↗</a>
            <a href={links.uber}>Uber ↗</a>
          </div>
        </div>
        <div>
          <h3>Horários</h3>
          <p>
            Seg a qui · 11h30 às 23h30
            <br />
            Sex · 11h30 às 00h30
            <br />
            Sáb · 12h às 00h30
            <br />
            Dom · 12h às 23h30
          </p>
        </div>
        <div>
          <h3>Contato</h3>
          <a href="tel:+551143071314">(11) 4307-1314</a>
          <a href="mailto:atendimento@blackrockburger.com.br">
            atendimento@blackrockburger.com.br
          </a>
          <div className="actions">
            <a href={whatsapp("Olá, BlackRock!")}>WhatsApp</a>
            <a aria-label="Instagram" href={links.instagram}>
              <Instagram />
            </a>
            <a
              aria-label="Facebook"
              href="https://www.facebook.com/blackrockburgergru/"
            >
              <Facebook />
            </a>
          </div>
        </div>
        <div>
          <button onClick={() => open("Franquia")}>
            Seja franqueado <ArrowUpRight />
          </button>
          <button onClick={() => open("Contato")}>
            Fale conosco <ArrowUpRight />
          </button>
          <a href="#inicio">
            Início <ArrowUp />
          </a>
        </div>
      </footer>
      <dialog
        ref={modal}
        onClose={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
        onKeyDown={(e) => {
          if (panel === "Galeria") {
            if (e.key === "ArrowRight") move(1);
            if (e.key === "ArrowLeft") move(-1);
          }
        }}
      >
        <div className="inside">
          <button
            className="close"
            onClick={() => modal.current?.close()}
            aria-label="Fechar"
          >
            <X />
          </button>
          {panel === "Galeria" ? (
            <>
              <img
                src={"./" + gallery[photo][0] + ".webp"}
                alt={gallery[photo][1]}
              />
              <div className="row">
                <button aria-label="Foto anterior" onClick={() => move(-1)}>
                  <ArrowLeft />
                </button>
                {gallery[photo][1]}
                <button aria-label="Próxima foto" onClick={() => move(1)}>
                  <ArrowRight />
                </button>
              </div>
            </>
          ) : panel === "Lanche" ? (
            <>
              <img src={"./" + dish[3] + ".webp"} alt={dish[1]} />
              <h3>{dish[1]}</h3>
              <p>{dish[2]}</p>
              <div className="actions">
                <a
                  className="primary"
                  href={links.Cardápio}
                  target="_blank"
                  rel="noreferrer"
                >
                  Menu oficial ↗
                </a>
                <a href={links.delivery} target="_blank" rel="noreferrer">
                  Pedir no iFood ↗
                </a>
              </div>
            </>
          ) : (
            panel && <RequestForm title={panel} />
          )}
        </div>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
