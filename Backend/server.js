const express = require("express");
const mysql = require("mysql2");

const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Kamal4321!",
  database: "todo",
});

const ensureColumnExists = (columnName, definition) => {
  db.query(`SHOW COLUMNS FROM todoItems LIKE '${columnName}'`, (err, result) => {
    if (err) {
      console.log(`Error checking column ${columnName}:`, err);
      return;
    }
    if (!result.length) {
      db.query(`ALTER TABLE todoItems ADD COLUMN ${definition}`, (alterErr) => {
        if (alterErr) {
          console.log(`Error adding column ${columnName}:`, alterErr);
          return;
        }
        console.log(`Added missing column ${columnName}`);
      });
    }
  });
};

db.connect((err) => {
  if (err) {
    console.log("Error connecting to the database");
    return;
  }
  console.log("Connected with the database");
  ensureColumnExists("dueDate", "dueDate DATE NULL");
  ensureColumnExists("taskOfDay", "taskOfDay TINYINT(1) DEFAULT 0");
});

app.get("/", (req, res) => {
  console.log("Default Route");
  db.query(`select *from todoItems`, (err, result) => {
    if (err) {
      console.log("Error fetching data from the database", err);
      return;
    }
    console.log("Data fecteched successfully from the database", res);
    res.send(result);
  });
});


app.post("/add-item", (req, res) => {
  console.log(req.body);
  const dueDate = req.body.dueDate ? `"${req.body.dueDate}"` : "NULL";
  const taskOfDay = req.body.taskOfDay ? 1 : 0;

  const insertItem = () => {
    db.query(
      `insert into todoItems(taskname, itemdescription, dueDate, taskOfDay) values("${req.body.taskname}", "${req.body.itemdescription}", ${dueDate}, ${taskOfDay})`,
      (err, result) => {
        if (err) {
          console.log("Error inserting data into the database", err);
          res.status(500).send("Error adding item");
          return;
        }
        console.log("Data inserted successfully");
        res.send("Item added successfully!");
      },
    );
  };

  if (taskOfDay) {
    db.query("update todoItems set taskOfDay = 0", (err) => {
      if (err) {
        console.log("Error clearing previous task-of-day", err);
      }
      insertItem();
    });
  } else {
    insertItem();
  }
  console.log("Add Item Route ");
});


app.put("/edit-item", (req, res) => {
  console.log("line 54", req.body);
  const dueDate = req.body.dueDate ? `"${req.body.dueDate}"` : "NULL";
  const taskOfDay = req.body.taskOfDay ? 1 : 0;

  const updateItem = () => {
    db.query(
      `update todoItems set taskname="${req.body.taskname}", itemdescription="${req.body.itemdescription}", dueDate=${dueDate}, taskOfDay=${taskOfDay} where id=${req.body.id}`,
      (err, result) => {
        if (err) {
          console.log("Error updating data in the database", err);
          res.status(500).send("Error updating item");
          return;
        }
        console.log("Data updated successfully");
        res.send("Item edited successfully!");
      }
    );
  };

  if (taskOfDay) {
    db.query("update todoItems set taskOfDay = 0", (err) => {
      if (err) {
        console.log("Error clearing previous task-of-day", err);
      }
      updateItem();
    });
  } else {
    updateItem();
  }
});

app.delete("/delete-item", (req, res) => {
  console.log("Delete request:", req.body);
  db.query(
    `delete from todoItems where id=${req.body.id}`,
    (err, result) => {
      if (err) {
        console.log("Error deleting data from the database", err);
        res.status(500).send("Error deleting item");
        return;
      }
      console.log("Data deleted successfully");
      res.send("Item deleted successfully!");
    }
  );
});

app.put("/complete-item", (req, res) => {
  console.log("Complete request:", req.body);
  db.query(
    `update todoItems set completed=${req.body.completed ? 1 : 0} where id=${req.body.id}`,
    (err, result) => {
      if (err) {
        console.log("Error updating data in the database", err);
        res.status(500).send("Error updating item");
        return;
      }
      console.log("Task marked as completed");
      res.send("Item marked as completed!");
    }
  );
});

app.put("/task-of-day", (req, res) => {
  console.log("Task of day request:", req.body);
  const taskOfDay = req.body.taskOfDay ? 1 : 0;

  if (taskOfDay && req.body.id) {
    db.query(
      "update todoItems set taskOfDay = IF(id = ?, 1, 0)",
      [req.body.id],
      (err, result) => {
        if (err) {
          console.log("Error updating task of the day", err);
          res.status(500).send("Error setting task of the day");
          return;
        }
        res.send("Task of the day updated!");
      }
    );
  } else {
    db.query(
      "update todoItems set taskOfDay = 0",
      (err, result) => {
        if (err) {
          console.log("Error clearing task of the day", err);
          res.status(500).send("Error clearing task of the day");
          return;
        }
        res.send("Task of the day cleared!");
      }
    );
  }
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
