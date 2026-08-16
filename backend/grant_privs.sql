GRANT ALL PRIVILEGES ON `tree_plus_plus`.* TO 'tree_plus_plus_user'@'localhost';
GRANT ALL PRIVILEGES ON `tree_plus_plus`.* TO 'tree_plus_plus_user'@'127.0.0.1';
CREATE USER IF NOT EXISTS 'tree_plus_plus_user'@'::1' IDENTIFIED BY 'TreeSorter123';
GRANT ALL PRIVILEGES ON `tree_plus_plus`.* TO 'tree_plus_plus_user'@'::1';
FLUSH PRIVILEGES;
