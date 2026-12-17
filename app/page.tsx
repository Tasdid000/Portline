"use client";

import { useEffect, useRef, useState } from "react";
import {
  Boxes,
  Container,
  Mail,
  MapPin,
  Menu,
  PackageCheck,
  Plus,
  Route,
  Ship,
  Truck,
  X,
} from "lucide-react";
import { company, services, previewOnly } from "./company";
import { chapters, useJourney } from "./journey";
import Quote from "./quote";

const icons = [Container, Truck, Ship];
const milestones = [
  {
    icon: MapPin,
    title: "Pickup planning",
    text: "We confirm the loading window and match the truck to your cargo.",
  },
  {
    icon: Route,
    title: "Route updates",
    text: "Your coordinator shares progress and flags delays along the route.",
  },
  {
    icon: PackageCheck,
    title: "Delivery checks",
    text: "We confirm the handover with your receiving team and collect proof of delivery.",
  },
];

function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="brand"
      aria-label={company.name + " home"}
      onClick={onClick}
    >
      <svg viewBox="0 0 55 44" fill="currentColor" aria-hidden="true">
        <path d="M16 2h25a12 12 0 0 1 0 24H22.6l3.6-9h14a3 3 0 1 0 0-6H12.4L16 2ZM10.8 15H22L11.2 42H0L10.8 15Z" />
      </svg>
      {company.name}
    </button>
  );
}

export default function Home() {
  const { root, drawing, jump, active, position, reduce } = useJourney();
  const [modal, setModal] = useState<{
    contact: boolean;
    service?: string;
  } | null>(null);
  const [menu, setMenu] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(0);
  const [nav, setNav] = useState("home");
  const trigger = useRef<HTMLButtonElement>(null);
  const mid = position === "journey";
  useEffect(() => {
    if (mid) setMenu(false);
  }, [mid]);
  const dark = mid && active === 2;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && menu) {
        setMenu(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);
  function quote(service?: string) {
    setMenu(false);
    setModal({ contact: false, service });
  }
  function contact() {
    setMenu(false);
    setModal({ contact: true });
  }
  function home() {
    setMenu(false);
    setNav("home");
    jump(0);
  }
  function info(target: "services" | "about") {
    setMenu(false);
    setNav(target);
    document
      .getElementById(target)
      ?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  }
  function travel(i: number) {
    if (reduce) {
      setExpanded(i);
      info("services");
    } else jump(chapters[i]);
  }
  return (
    <>
      <a className="skip" href="#services">
        Skip to services
      </a>
      <header
        className={
          "header " +
          (mid ? "inStory " : "") +
          (dark ? "dark " : "") +
          (position === "about" ? "fixed " : "") +
          (menu ? "open" : "")
        }
      >
        <div className="headerInner wrap">
          <Brand onClick={home} />
          <nav className="nav" id="navigation" aria-label="Main">
            <button
              onClick={home}
              aria-current={position === "home" ? "page" : undefined}
            >
              Home
            </button>
            <button
              onClick={() => info("services")}
              aria-current={
                position === "about" && nav === "services" ? "page" : undefined
              }
            >
              Services
            </button>
            <button
              onClick={() => info("about")}
              aria-current={
                position === "about" && nav !== "services" ? "page" : undefined
              }
            >
              About us
            </button>
            <button onClick={contact}>Contact</button>
          </nav>
          <div className="tools">
            {mid && (
              <button className="skipStory" onClick={() => info("services")}>
                Skip journey
              </button>
            )}
            <button className="button topQuote" onClick={() => quote()}>
              Get a quote
            </button>
            <button
              ref={trigger}
              className="toggle"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-controls="navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <button
          className="shade"
          aria-label="Dismiss navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <main>
        <section
          className="journey"
          id="home"
          ref={root}
          aria-label="Freight journey"
          data-panel="intro"
        >
          <div className="stage">
            <div className="wrap hero">
              <div className="intro" inert={mid}>
                <h1>
                  Freight
                  <br />
                  in motion<span className="period">.</span>
                </h1>
                <p>{company.description}</p>
                <button
                  className="button blue"
                  onClick={() => info("services")}
                  tabIndex={mid ? -1 : 0}
                >
                  Explore services
                </button>
              </div>
              <div className="art">
                <img
                  fetchPriority="high"
                  width="1536"
                  height="1024"
                  src="/images/handling.webp"
                  alt="A blue reach stacker lifting an orange shipping container"
                />
              </div>
            </div>
            <div className="highway" aria-hidden="true">
              <div className="lanes" />
            </div>
            <div
              className="model"
              role="img"
              aria-label="The reach stacker lowers the container onto a Portline truck, which drives toward the port."
            >
              <img
                className="fallback aerial"
                src="/motion/overhead.webp"
                width="1152"
                height="648"
                alt=""
              />
              <img
                className="fallback truck"
                src="/motion/truck.webp"
                width="1152"
                height="648"
                alt=""
              />
              <canvas ref={drawing} width="1152" height="648" />
            </div>
            <div className="loadingText">
              <h2>Cargo handling</h2>
              <p>
                From the yard to the trailer, we check and secure your load.
              </p>
            </div>
            <div className="overland wrap">
              <div className="roadIntro">
                <h2>
                  By road<span className="period">.</span>
                  <br />
                  From door
                  <br />
                  to port<span className="period">.</span>
                </h2>
                <p>
                  We plan the route around your pickup time and the vessel’s
                  departure.
                </p>
              </div>
              <div className="milestones">
                {milestones.map(({ icon: Icon, title, text }) => (
                  <article key={title}>
                    <Icon size={34} strokeWidth={1.5} />
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </div>
            <div className="ocean">
              <div className="seaTexture" />
              <div className="vessel">
                <img
                  src="/images/vessel.webp"
                  alt="An overhead view of a container ship crossing deep blue water"
                  width="1024"
                  height="1536"
                />
              </div>
              <div className="seaTitle">
                <h2>
                  From the
                  <br />
                  road to the
                  <br />
                  open sea.
                </h2>
              </div>
              <div className="oceanText wrap">
                <div>
                  <h2>
                    Ocean
                    <br />
                    freight.
                  </h2>
                  <p>
                    We arrange bookings, shipping documents and pickup at the
                    arrival port.
                  </p>
                </div>
                <div className="seaOptions">
                  <article>
                    <Container size={32} strokeWidth={1.5} />
                    <h3>Full container</h3>
                    <p>
                      Reserve the whole container for a large or sensitive load.
                    </p>
                  </article>
                  <article>
                    <Boxes size={32} strokeWidth={1.5} />
                    <h3>Shared container</h3>
                    <p>Share space with other cargo bound for the same port.</p>
                  </article>
                </div>
              </div>
            </div>
            <div className="introFooter wrap" inert={mid}>
              <button
                onClick={() => (reduce ? info("services") : jump(0.77))}
                className="scrollCue"
                tabIndex={mid ? -1 : 0}
              >
                <span className="mouse" aria-hidden="true" />
                {reduce ? "View services" : "Scroll to explore"}
              </button>
              <div
                className="chapters"
                aria-label="Freight scenes"
                role="group"
              >
                {services.map((s, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      onClick={() => travel(i)}
                      tabIndex={mid ? -1 : 0}
                      className={i === 0 ? "selected" : ""}
                      key={s.name}
                    >
                      <Icon size={22} strokeWidth={1.7} />
                      <span>{s.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {mid && (
              <div className={"controls " + (dark ? "dark" : "")}>
                <div
                  className="smallNav"
                  role="group"
                  aria-label="Journey chapters"
                >
                  {services.map(({ name }, i) => {
                    const Icon = icons[i];
                    return (
                      <button
                        key={name}
                        title={name}
                        aria-label={name}
                        aria-current={active === i ? "step" : undefined}
                        onClick={() => travel(i)}
                      >
                        <Icon size={19} strokeWidth={1.7} />
                        <span>{name}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="progress" />
              </div>
            )}
          </div>
        </section>
        <section id="about" className="information wrap">
          <img
            className="terminal"
            src="/images/terminal.webp"
            alt="A truck passing rows of containers at the freight terminal"
            width="1122"
            height="1402"
            loading="lazy"
          />
          <div className="infoCopy">
            <h2>
              About <br />
              {company.name}
              <span className="period">.</span>
            </h2>
            <p>{company.about}</p>
            <div className="serviceList" id="services">
              <h3>Our services</h3>
              {services.map((s, i) => {
                const Icon = icons[i],
                  show = expanded === i;
                return (
                  <div key={s.name} className="serviceLine">
                    <button
                      className="serviceToggle"
                      aria-expanded={show}
                      aria-controls={"details-" + i}
                      onClick={() => setExpanded(show ? null : i)}
                    >
                      <Icon strokeWidth={1.65} />
                      {s.name}
                      <Plus className="expand" size={21} />
                    </button>
                    <div hidden={!show} id={"details-" + i} className="details">
                      <p>{s.summary}</p>
                      <p>{s.detail}</p>
                      <button
                        onClick={() => quote(s.name)}
                        className="textLink"
                      >
                        Request a quote
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <div className="footerContact">
            <h2>Ready to ship?</h2>
            <button className="button" onClick={() => quote()}>
              Get a quote
            </button>
          </div>
          <div className="footerNav">
            <Brand onClick={home} />
            <button onClick={contact}>
              <Mail size={17} />
              {previewOnly ? "Contact us" : company.email}
            </button>
            <button onClick={home}>Back to top</button>
          </div>
        </div>
      </footer>
      {modal && <Quote {...modal} onClose={() => setModal(null)} />}
    </>
  );
}
