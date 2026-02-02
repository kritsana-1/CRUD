const express = require("express");
const mysql = require("mysql");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const port = 5000;

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "students",
});

db.connect((err) => {
  if (err) {
    console.error("MySQL connection error:", err);
    process.exit(1);
  }
  console.log("MySQL connected successfully");
});
// คือ การตั้งค่าเส้นทางสำหรับการเพิ่มผู้ใช้ใหม่
app.post("/add_user", (req, res) => {
  console.log("POST /add_user body:", req.body);
  const sql =
    "INSERT INTO students_datalist (student_name,student_email,age,gender) VALUES (?,?,?,?)";
  const values = [
    req.body.student_name,
    req.body.student_email,
    req.body.age,
    req.body.gender,
  ];
  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("DB Insert error:", err);
      return res
        .status(500)
        .json({ message: "Something unexpected has occurred", error: err });
    }
    console.log("DB Insert success:", result);
    return res.json({ success: "Student added successfully" });
  });
});
// คือ การตั้งค่าเส้นทางสำหรับการดึงข้อมูลผู้ใช้ทั้งหมดจากฐานข้อมูล
app.get("/students", (req, res) => {
  const sql = "SELECT * FROM students_datalist";
  db.query(sql, (err, result) => {
    if (err) {
      console.error("DB Select error:", err);
      return res.status(500).json({ message: "Server error", error: err });
    }
    return res.json(result);
  });
});
// คือ การตั้งค่าเส้นทางสำหรับการดึงข้อมูลผู้ใช้ตาม ID จากฐานข้อมูล
app.get("/students/:id", (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM students_datalist WHERE student_id = ?";
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error("DB Select error:", err);
      return res.status(500).json({ message: "Server error", error: err });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    return res.json(results[0]);
  });
});
// คือ การตั้งค่าเส้นทางสำหรับการแก้ไขข้อมูลผู้ใช้
app.post("/edit_user", (req, res) => {
  const { id, student_name, student_email, age, gender } = req.body;
  const sql =
    "UPDATE students_datalist SET student_name = ?, student_email = ?, age = ?, gender = ? WHERE student_id = ?";
  const values = [student_name, student_email, age, gender, id];
  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("DB Update error:", err);
      return res.status(500).json({ message: "Update failed", error: err });
    }
    return res.json({ success: "Student updated successfully" });
  });
});

// ลบข้อมูลผู้ใช้ตาม ID
app.delete("/delete_user/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM students_datalist WHERE student_id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("DB Delete error:", err);
      return res.status(500).json({ message: "Delete failed", error: err });
    }
    return res.json({ message: "Student deleted successfully" });
  });
});

// แก้ไขข้อมูลผู้ใช้ตาม ID
app.put("/edit_user/:id", (req, res) => {
  const id = req.params.id;
  const { student_name, student_email, age, gender } = req.body;

  const sql =
    "UPDATE students_datalist SET student_name=?, student_email=?, age=?, gender=? WHERE student_id=?";
  const values = [student_name, student_email, age, gender, id];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("DB Update error:", err);
      return res.status(500).json({ message: "Update failed", error: err });
    }
    res.json({ message: "Student updated successfully" });
  });
});

// เริ่มต้นเซิร์ฟเวอร์
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
// GET	ดึงข้อมูล		Read
// POST	ส่งข้อมูลใหม่		Create
// PUT	แก้ไขข้อมูล 	Update
// DELETE	ลบข้อมูล		Delete