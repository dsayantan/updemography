# UP electoral-roll booth atlas

Open `index.html` in a browser (works straight from disk, no server needed).

- **Map** (`index.html`): 403 assembly constituencies. Shade by religion, caste category, one caste, women / age shares,
  voters, Assembly 2022 winner or Lok Sabha 2024 segment leader. Click a constituency → religion, caste and age charts in
  the side panel. Double-click (or the button in the panel) → booth page.
- **Booth page** (`ac.html?ac=N`): charts for the constituency, then every booth (part) with gender, age brackets,
  religion, caste category mix, largest caste, a chosen caste's share and the top-10 surnames. Click headers to sort,
  filter by booth / locality / surname, download CSV.
- **Claims and objections** (`statutory.html`): ECI statutory lists (Forms 9, 10, 11, 11A, 11B), 27 Oct 2025 – 7 Dec 2026,
  per constituency. Form 10 objections are tied to the roll voter by part/serial (86 %): sex, age, estimated religion of
  the objected voter, objector type (self, third party, bulk objector with 20+ in one seat, ERO/AERO) and whether the name
  was later removed. Form 9 applicants by phase and estimated religion. Aggregates only; no names.

## Method and limits

- Analysis uses the **SSR draft roll 2027**. Booth = part number.
- **Religion**: naive-Bayes classifier over every word of the voter's and relative's name, self-trained on the 13.6 crore
  2027 records from seed name lists. Statewide result 19.7 % Muslim, 0.4 % Sikh (Census 2011: 19.3 %, 0.3 %).
- **Caste**: surname dictionary (`scripts/castedict.py`). Surname = voter's own later name words, else the relative's,
  else the most common caste in the same small household (≤ 15 voters with the same house number in the part).
  Ambiguous surnames (Singh, Verma, Chauhan, Chaudhary, Gautam, Bharti, Sagar, Malik) are kept as their own groups.
  Most voters write no caste surname, so **SC voters in particular are under-counted** and many are in "Unknown" or
  "Singh (unspecified)". Treat caste numbers as indicative.
- **Mother tongue** is not recorded in electoral rolls, so it is not shown.
- **Polling-station names** are not in the roll files; booths are labelled with their three largest localities
  (section names).
