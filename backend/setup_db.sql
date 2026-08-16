-- Tree++: Fix MySQL user for XAMPP
DROP USER IF EXISTS 'tree_plus_plus_user'@'%localhost';
DROP USER IF EXISTS 'tree_plus_plus_user'@'localhost';
DROP USER IF EXISTS 'tree_plus_plus_user'@'127.0.0.1';

CREATE USER 'tree_plus_plus_user'@'localhost' IDENTIFIED BY 'TreeSorter123';
CREATE USER 'tree_plus_plus_user'@'127.0.0.1' IDENTIFIED BY 'TreeSorter123';

GRANT ALL PRIVILEGES ON `tree_plus_plus`.* TO 'tree_plus_plus_user'@'localhost';
GRANT ALL PRIVILEGES ON `tree_plus_plus`.* TO 'tree_plus_plus_user'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `test_tree_plus_plus`.* TO 'tree_plus_plus_user'@'localhost';
GRANT ALL PRIVILEGES ON `test_tree_plus_plus`.* TO 'tree_plus_plus_user'@'127.0.0.1';

FLUSH PRIVILEGES;

SELECT user, host, plugin FROM mysql.user WHERE user = 'tree_plus_plus_user';
