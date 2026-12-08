"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { BrandLabAnswers } from "@/lib/brand-lab";
import "./brand-lab-admin.css";

type Submission = {
  id: string;
  name: string;
  brand: string;
  industry: string;
  email: string;
  status: string;
  consultation_notes: string;
  answers: BrandLabAnswers;
  created_at: string;
};
type Invitation = {
  id: string;
  client_name: string;
  brand_name: string;
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
};
type Upload = {
  id: string;
  submission_id: string;
  original_name: string;
  caption: string;
  url: string;
};
type Board = {
  submission_id: string;
  direction: string;
  logo_concepts: string;
  website_direction: string;
  photography_ideas: string;
  cinematography_ideas: string;
  social_strategy: string;
  recommended_services: string;
  next_steps: string;
};
type Asset = {
  id: string;
  category: string;
  title: string;
  image_url: string;
  source_note: string;
};
type Data = {
  submissions: Submission[];
  invitations: Invitation[];
  uploads: Upload[];
  boards: Board[];
  assets: Asset[];
};
const EMPTY: Data = {
  submissions: [],
  invitations: [],
  uploads: [],
  boards: [],
  assets: [],
};
const BOARD_FIELDS: {
  key: keyof Omit<Board, "submission_id">;
  label: string;
}[] = [
  { key: "direction", label: "Creative direction" },
  { key: "logo_concepts", label: "Logo concepts" },
  { key: "website_direction", label: "Website direction" },
  { key: "photography_ideas", label: "Photography ideas" },
  { key: "cinematography_ideas", label: "Cinematography ideas" },
  { key: "social_strategy", label: "Social media strategy" },
  { key: "recommended_services", label: "Recommended services" },
  { key: "next_steps", label: "Potential next steps" },
];

export function BrandLabAdmin() {
  const [data, setData] = useState<Data>(EMPTY);
  const [selected, setSelected] = useState<string>("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [inviteLink, setInviteLink] = useState("");
  const [invite, setInvite] = useState({
    name: "",
    brand: "",
    welcome: "",
    photo: "",
    questions: "",
    visualOptions: "",
    expiresAt: "",
  });
  const [asset, setAsset] = useState({
    category: "",
    title: "",
    image: "",
    source: "",
    industry: "",
  });
  const [board, setBoard] = useState<Partial<Board>>({});
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("new");
  const active = data.submissions.find((item) => item.id === selected);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/brand-lab", {
        cache: "no-store",
      });
      if (!response.ok)
        throw new Error(
          "The Brand Lab database is unavailable. Apply the migration to a preview environment and configure its server credentials.",
        );
      const result = (await response.json()) as Data;
      setData(result);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load Brand Lab Studio.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);
  useEffect(() => {
    const submission = data.submissions.find((item) => item.id === selected);
    const found = data.boards.find((item) => item.submission_id === selected);
    queueMicrotask(() => {
      setNotes(submission?.consultation_notes || "");
      setStatus(submission?.status || "new");
      setBoard(found || {});
    });
  }, [selected, data]);

  async function write(
    method: "POST" | "PATCH",
    body: Record<string, unknown>,
  ) {
    setMessage("");
    try {
      const response = await fetch("/api/admin/brand-lab", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save.");
      await load();
      setMessage("Saved.");
      return result;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save.");
      return null;
    }
  }

  return (
    <main className="bl-admin">
      <div className="bl-admin-head">
        <Link href="/admin/dashboard">Back to control room</Link>
        <span>SALRAZA Studio</span>
      </div>
      <h1>The Brand Lab</h1>
      <p>
        Client discoveries, personalized invitations and consultation planning.
      </p>
      {message && (
        <p role="status" className="bl-admin-message">
          {message}
        </p>
      )}
      {loading && <p>Loading studio…</p>}
      <div className="bl-admin-grid">
        <section>
          <h2>Creative passports</h2>
          {data.submissions.length === 0 && <p>No submissions yet.</p>}
          {data.submissions.map((item) => (
            <button
              key={item.id}
              className={selected === item.id ? "active" : ""}
              onClick={() => setSelected(item.id)}
            >
              <strong>{item.brand}</strong>
              <span>
                {item.name} · {item.industry}
              </span>
              <small>
                {item.status} · {new Date(item.created_at).toLocaleDateString()}
              </small>
            </button>
          ))}
        </section>
        <section className="bl-admin-detail">
          {active ? (
            <>
              <h2>{active.brand}</h2>
              <p>
                {active.name} ·{" "}
                <a href={`mailto:${active.email}`}>{active.email}</a>
              </p>
              <div className="bl-admin-answers">
                {Object.entries(active.answers)
                  .filter(([, value]) =>
                    Array.isArray(value) ? value.length > 0 : Boolean(value),
                  )
                  .map(([key, value]) => (
                    <div key={key}>
                      <strong>{key.replace(/([A-Z])/g, " $1")}</strong>
                      <span>
                        {Array.isArray(value)
                          ? value.join(", ")
                          : String(value)}
                      </span>
                    </div>
                  ))}
              </div>
              <h3>Private inspiration</h3>
              <div className="bl-admin-uploads">
                {data.uploads
                  .filter((item) => item.submission_id === selected)
                  .map((item) => (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      key={item.id}
                    >
                      <img
                        src={item.url}
                        alt={item.caption || item.original_name}
                      />
                      <span>{item.caption || item.original_name}</span>
                    </a>
                  ))}
              </div>
              <h3>Lead status and consultation notes</h3>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="new">New</option>
                <option value="reviewing">Reviewing</option>
                <option value="consultation">Consultation</option>
                <option value="closed">Closed</option>
              </select>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Private notes"
              />
              <button
                className="bl-admin-primary"
                onClick={() =>
                  write("PATCH", {
                    kind: "submission",
                    id: selected,
                    status,
                    notes,
                  })
                }
              >
                Save lead
              </button>
              <h3>Vision Board</h3>
              <p>Prepare recommendations for the free creative consultation.</p>
              {BOARD_FIELDS.map((field) => (
                <label key={field.key}>
                  {field.label}
                  <textarea
                    value={board[field.key] || ""}
                    onChange={(event) =>
                      setBoard((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                  />
                </label>
              ))}
              <button
                className="bl-admin-primary"
                onClick={() =>
                  write("PATCH", { kind: "vision", id: selected, ...board })
                }
              >
                Save Vision Board
              </button>
            </>
          ) : (
            <p>Select a creative passport to review.</p>
          )}
        </section>
      </div>
      <div className="bl-admin-grid bl-admin-lower">
        <section>
          <h2>Personalized invitations</h2>
          <p>
            Create a one-time private link for a client. Copy the link when it
            appears; the code is not shown again.
          </p>
          <div className="bl-admin-fields">
            <input
              placeholder="Client name"
              value={invite.name}
              onChange={(event) =>
                setInvite({ ...invite, name: event.target.value })
              }
            />
            <input
              placeholder="Business name"
              value={invite.brand}
              onChange={(event) =>
                setInvite({ ...invite, brand: event.target.value })
              }
            />
            <textarea
              placeholder="Personalized welcome"
              value={invite.welcome}
              onChange={(event) =>
                setInvite({ ...invite, welcome: event.target.value })
              }
            />
            <input
              type="url"
              placeholder="Optional welcome photograph HTTPS URL"
              value={invite.photo}
              onChange={(event) =>
                setInvite({ ...invite, photo: event.target.value })
              }
            />
            <textarea
              placeholder="Custom questions, one per line"
              value={invite.questions}
              onChange={(event) =>
                setInvite({ ...invite, questions: event.target.value })
              }
            />
            <textarea
              placeholder="Visual options, one per line: Name | /portfolio/image.jpg"
              value={invite.visualOptions}
              onChange={(event) =>
                setInvite({ ...invite, visualOptions: event.target.value })
              }
            />
            <label>
              Expires on
              <input
                type="datetime-local"
                value={invite.expiresAt}
                onChange={(event) =>
                  setInvite({ ...invite, expiresAt: event.target.value })
                }
              />
            </label>
            <button
              className="bl-admin-primary"
              onClick={async () => {
                const result = await write("POST", {
                  kind: "invitation",
                  ...invite,
                  questions: invite.questions
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean),
                  visualOptions: invite.visualOptions
                    .split("\n")
                    .map((line) => {
                      const [name, image] = line
                        .split("|")
                        .map((part) => part.trim());
                      return { name, image };
                    }),
                });
                if (result) setInviteLink(result.link);
              }}
            >
              Create invitation
            </button>
          </div>
          {inviteLink && (
            <div className="bl-admin-invite-link">
              <input
                readOnly
                value={inviteLink}
                aria-label="New invitation link"
              />
              <button onClick={() => navigator.clipboard.writeText(inviteLink)}>
                Copy
              </button>
            </div>
          )}
          {data.invitations.map((item) => (
            <div className="bl-admin-invite" key={item.id}>
              <span>
                {item.client_name || item.brand_name || "Invitation"}
                <small>
                  {item.revoked_at
                    ? "Revoked"
                    : item.expires_at && new Date(item.expires_at) < new Date()
                      ? "Expired"
                      : "Active"}
                </small>
              </span>
              {!item.revoked_at && (
                <button
                  onClick={() =>
                    write("PATCH", { kind: "revoke", id: item.id })
                  }
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </section>
        <section>
          <h2>Visual library</h2>
          <p>
            Use original SALRAZA work or imagery with rights to display. Add
            categories and industry references as the library grows.
          </p>
          <div className="bl-admin-fields">
            <input
              placeholder="Category"
              value={asset.category}
              onChange={(event) =>
                setAsset({ ...asset, category: event.target.value })
              }
            />
            <input
              placeholder="Title"
              value={asset.title}
              onChange={(event) =>
                setAsset({ ...asset, title: event.target.value })
              }
            />
            <input
              placeholder="SALRAZA portfolio path or HTTPS URL"
              value={asset.image}
              onChange={(event) =>
                setAsset({ ...asset, image: event.target.value })
              }
            />
            <input
              placeholder="Source or license note"
              value={asset.source}
              onChange={(event) =>
                setAsset({ ...asset, source: event.target.value })
              }
            />
            <input
              placeholder="Industry (optional)"
              value={asset.industry}
              onChange={(event) =>
                setAsset({ ...asset, industry: event.target.value })
              }
            />
            <button
              className="bl-admin-primary"
              onClick={() => write("POST", { kind: "asset", ...asset })}
            >
              Add asset
            </button>
          </div>
          <p>{data.assets.length} assets configured</p>
          <div className="bl-admin-assets">
            {data.assets.map((item) => (
              <div key={item.id}>
                <img src={item.image_url} alt="" />
                <span>
                  {item.category}: {item.title}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
