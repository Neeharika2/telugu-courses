-- Learners who solved DSA sheet problems before the course had an "Enroll"
-- button: enrol them, so the course shows on their dashboard.
insert into enrollments (id, user_id, course_id, source)
select 'enr_' || replace(gen_random_uuid()::text, '-', ''), learner.user_id, c.id, 'free'
from (select distinct user_id from sheet_progress where done) learner
join courses c on c.slug = 'data-structures-and-algorithms'
on conflict (user_id, course_id) do nothing;
