"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type Status,
} from "@/lib/ration-desk";


const STATUS_LABELS: Record<Status, string> = {
  eligible: "eligible",
  review: "review",
  not_eligible: "not eligible",
};

const STORAGE_KEY = "ration-desk";

type FormState = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  cnic: "",
  phone: "",
  area: "",
  members: "",
  income: "",
};

function parseNumber(raw: string): number {
  return raw.trim() === "" ? Number.NaN : Number(raw);
}

function getFamilies(data: unknown): Family[] {
  if (!data || typeof data !== "object") {
    return [];
  }
  const record = data as { families?: unknown };
  if (!Array.isArray(record.families)) {
    return [];
  }
  return record.families as Family[];
}

export default function Home() {
  const deskRef = useRef(createRationDesk());
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [families, setFamilies] = useState<Family[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        deskRef.current = createRationDesk(parsed);
      } catch {
        deskRef.current = createRationDesk();
      }
    }
    setFamilies(getFamilies(deskRef.current.getData()));
  }, []);

  function onChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors([]);
    setSuccess("");

    const result = deskRef.current.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: parseNumber(form.members),
      income: parseNumber(form.income),
    });

    if (!result.ok) {
      setErrors(result.error.split("\n"));
      return;
    }

    const masked = maskCnic(form.cnic);
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(deskRef.current.getData()),
    );
    setFamilies(getFamilies(deskRef.current.getData()));
    setSuccess(
      `Family saved. CNIC ${masked}. Status: ${STATUS_LABELS[result.status]}.`,
    );
    setForm(EMPTY_FORM);
  }

  return (
    <main>
      <h1>Ration Desk</h1>
      <p className="subtitle">Register families for monthly ration support.</p>

      <nav className="menu" aria-label="Main menu">
        <a href="/" aria-current="page">
          Families
        </a>
        <a href="/stock">Stock</a>
        <Link href="/distribution">Distribution</Link>
        <Link href="/report">Report</Link>
      </nav>

      <section className="card">
        <h2>Register a family</h2>
        <form onSubmit={onSubmit} className="form">
          <label>
            Head of family name
            <input name="name" value={form.name} onChange={onChange} />
          </label>

          <label>
            CNIC
            <input
              name="cnic"
              value={form.cnic}
              onChange={onChange}
              placeholder="42101-1234567-1"
            />
          </label>

          <label>
            Phone
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
              placeholder="03001234567"
            />
          </label>

          <label>
            Area
            <select name="area" value={form.area} onChange={onChange}>
              <option value="">Select an area</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>

          <label>
            Family members
            <input
              name="members"
              value={form.members}
              onChange={onChange}
              inputMode="numeric"
            />
          </label>

          <label>
            Monthly income (rupees)
            <input
              name="income"
              value={form.income}
              onChange={onChange}
              inputMode="numeric"
            />
          </label>

          <button type="submit">Register family</button>
        </form>

        {errors.length > 0 && (
          <div className="errors" role="alert" aria-live="polite">
            <p>Please fix the following:</p>
            <ul>
              {errors.map((error, index) => (
                <li key={`${index}-${error}`}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {success && (
          <p className="success" role="status" aria-live="polite">
            {success}
          </p>
        )}
      </section>

      <section className="card">
        <h2>Registered families</h2>
        {families.length === 0 ? (
          <p>No families yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CNIC</th>
                  <th>Phone</th>
                  <th>Area</th>
                  <th>Members</th>
                  <th>Income</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {families.map((family, index) => (
                  <tr key={`${index}-${family.phone}-${family.members}-${family.income}`}>
                    <td>{family.name}</td>
                    <td>{maskCnic(family.cnic)}</td>
                    <td>{family.phone}</td>
                    <td>{family.area}</td>
                    <td>{family.members}</td>
                    <td>{family.income}</td>
                    <td>{STATUS_LABELS[family.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
