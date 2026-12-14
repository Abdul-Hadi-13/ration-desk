"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  createRationDesk,
  ITEMS,
  maskCnic,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

type Slip = {
  slip: string;
  name: string;
  maskedCnic: string;
  area: string;
  date: string;
  packageSize: "Small" | "Large";
  amounts: Record<Item, number>;
};

function today(): string {
  const now = new Date();
  const year = String(now.getFullYear()).padStart(4, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function packageSizeLabel(amounts: Record<Item, number>): "Small" | "Large" {
  return amounts.flour > 10 ? "Large" : "Small";
}

export default function DistributionPage() {
  const deskRef = useRef<RationDesk>(createRationDesk());
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        deskRef.current = createRationDesk(JSON.parse(raw) as unknown);
      } catch {
        deskRef.current = createRationDesk();
      }
    }
    setDate(today());
  }, []);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSlip(null);

    const result = deskRef.current.distribute(cnic, date);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    const family = deskRef.current.getFamily(cnic);
    if (!family) {
      setError("This CNIC is not registered.");
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(deskRef.current.getData()),
    );
    setSlip({
      slip: result.slip,
      name: family.name,
      maskedCnic: maskCnic(family.cnic),
      area: family.area,
      date,
      packageSize: packageSizeLabel(result.package),
      amounts: result.package,
    });
    setCnic("");
  }

  return (
    <main>
      <h1>Distribution day</h1>
      <p className="subtitle">
        Give the monthly ration and check the slip before the family leaves.
      </p>

      <p>
        <Link href="/">Back to family registration</Link>
      </p>

      <section className="card">
        <h2>Give ration</h2>
        <form onSubmit={onSubmit} className="form">
          <label>
            CNIC
            <input
              name="cnic"
              value={cnic}
              onChange={(event) => setCnic(event.target.value)}
              placeholder="42101-1234567-1"
            />
          </label>

          <label>
            Date
            <input
              type="date"
              name="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>

          <button type="submit">Give ration</button>
        </form>

        {error && (
          <div className="errors" role="alert" aria-live="polite">
            {error}
          </div>
        )}
      </section>

      {slip && (
        <section className="card success" role="status" aria-live="polite">
          <h2>Distribution slip</h2>
          <div className="table-wrap">
            <table>
              <tbody>
                <tr>
                  <th scope="row">Slip number</th>
                  <td>{slip.slip}</td>
                </tr>
                <tr>
                  <th scope="row">Family</th>
                  <td>{slip.name}</td>
                </tr>
                <tr>
                  <th scope="row">CNIC</th>
                  <td>{slip.maskedCnic}</td>
                </tr>
                <tr>
                  <th scope="row">Area</th>
                  <td>{slip.area}</td>
                </tr>
                <tr>
                  <th scope="row">Date</th>
                  <td>{slip.date}</td>
                </tr>
                <tr>
                  <th scope="row">Package size</th>
                  <td>{slip.packageSize}</td>
                </tr>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <th scope="row">{item}</th>
                    <td>{slip.amounts[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
