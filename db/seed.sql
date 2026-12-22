-- 1. Three people sign up (ids become 1,2,3)
INSERT INTO users (name, email, password_hash) VALUES
    ('Youssif', 'y@mail.com', 'not-a-real-hash'),
    ('Sara', 's@mail.com', 'not-a-real-hash'),
    ('Ali', 'a@mail.com', 'not-a-real-hash');

--2. Youssif (user 1) creates "WG"
INSERT INTO groups (name, created_by) VALUES ('WG', 1);

--3. All three join group 1 
INSERT INTO group_members(group_id, user_id) VALUES (1,1), (1,2), (1,3);

--4. Ali (user 3) pays $30 for groceries in group 1 
INSERT INTO expenses (group_id, paid_by, description, amount_cents)
VALUES (1,3,'Groceries', 3000);

--5. split $10 each
INSERT INTO expense_splits (expense_id, user_id, share_cents) VALUES
    (1,1,1000), (1,2,1000), (1,3,1000);

--6. Sara (user 2) pays Ali (user 3) back $10
INSERT INTO settlements (group_id, from_user_id, to_user_id, amount_cents)
VALUES(1,2,3,1000);
