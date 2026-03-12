CREATE DATABASE fitness_ai;

USE fitness_ai;

CREATE TABLE users(
id INT AUTO_INCREMENT PRIMARY KEY,
username VARCHAR(50),
password VARCHAR(255)
);

CREATE TABLE workouts(
id INT AUTO_INCREMENT PRIMARY KEY,
user_id INT,
exercise VARCHAR(100),
duration INT,
date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);