-- Easy / Medium / Hard for interview problems. The basics have none ('').
alter table sheet_problems
  add column difficulty text not null default ''
  check (difficulty in ('', 'easy', 'medium', 'hard'));
