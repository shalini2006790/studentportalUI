import React, { useState, useEffect } from "react";
import "./App.css";
import Header from "./Header";
import Footer from "./Footer";
import Auth from "./Auth";
import Analytics from "./analytics";
const API_URL = "http://127.0.0.1:8000";
function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("landing");
  const [homeOperation, setHomeOperation] = useState(null);
  const [students, setStudents] = useState([]);
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState("");
  const [className, setClassName] = useState("");
  const [phone, setPhone] = useState("");
  const [updateId, setUpdateId] = useState("");
  const [updateName, setUpdateName] = useState("");
  const [updateAge, setUpdateAge] = useState("");
  const [updateGrade, setUpdateGrade] = useState("");
  const [updateClass, setUpdateClass] = useState("");
  const [updatePhone, setUpdatePhone] = useState("");
  const [deleteId, setDeleteId] = useState("");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [complaintStudentId, setComplaintStudentId] = useState("");
  const [complaintText, setComplaintText] = useState("");
  const [updateComplaintId, setUpdateComplaintId] = useState("");
  const [updateComplaintText, setUpdateComplaintText] = useState("");
  const [smsStatus, setSmsStatus] = useState("");
  const fetchStudents = async (pageNumber = page) => {
    try {
      const res = await fetch(`${API_URL}/students?skip=${pageNumber * 5}&limit=5`);
      if (!res.ok) throw new Error("Failed to fetch students");
      const data = await res.json();
      setStudents(data);
      setHasMore(data.length === 5);
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => { if (user) fetchStudents(0); }, [user]);
  // search functionality
  const handleSearch = async () => {
    if (!searchQuery.trim()) { alert("Please enter a search term"); return; }
    try {
      setIsSearching(true);
      const res = await fetch(`${API_URL}/students/search/${searchQuery}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setSearchResults(data);
      if (data.length === 0) alert("No students found");
    } catch (err) { alert(err.message); }
  };
  const clearSearch = () => { setSearchQuery(""); setSearchResults([]); setIsSearching(false); };
  // sms sending function
  const sendSms = async (phone_number, student_name, grade, complaint_text) => {
    if (!phone_number) return;
    try {
      const res = await fetch(`${API_URL}/send_sms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone_number, student_name, grade, complaint_text })
      });
      const data = await res.json();
      setSmsStatus(data.message || "SMS sent");
      setTimeout(() => setSmsStatus(""), 3000);
    } catch (err) {
      setSmsStatus("SMS failed");
      setTimeout(() => setSmsStatus(""), 3000);
    }
  };
  // add student function
  const handleAdd = async () => {
    if (!id || !name || !age || !grade || !className || !phone) { alert("Fill all fields"); return; }
    try {
      const res = await fetch(`${API_URL}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, age: parseInt(age), grade, class_name: className, phone, username: user.username })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      setStudents([...students, { id, name, age: parseInt(age), grade, class_name: className, phone }]);
      setId(""); setName(""); setAge(""); setGrade(""); setClassName(""); setPhone("");
      alert(data.message);
      await sendSms(phone, name, grade, "Welcome student added successfully!");
    } catch (err) { alert(err.message); }
  };
  //update student function
  const handleUpdate = async () => {
    if (!updateId) { alert("Enter Student ID"); return; }
    try {
      const res = await fetch(`${API_URL}/students/${updateId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: updateName || undefined,
          age: updateAge ? parseInt(updateAge) : undefined,
          grade: updateGrade || undefined,
          class_name: updateClass || undefined,
          phone: updatePhone || undefined,
          username: user.username
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      setStudents(students.map(s => s.id === updateId ? { 
        ...s,
        name: updateName || s.name,
        age: updateAge || s.age,
        grade: updateGrade || s.grade,
        class_name: updateClass || s.class_name,
        phone: updatePhone || s.phone
      } : s));
      setUpdateId(""); setUpdateName(""); setUpdateAge(""); setUpdateGrade(""); setUpdateClass(""); setUpdatePhone("");
      alert(data.message);
      await sendSms(updatePhone, updateName || "", updateGrade || "", "Student details updated successfully!");
    } catch (err) { alert(err.message); }
  };
  // delete student function
  const handleDelete = async () => {
    if (!deleteId) { alert("Enter Student ID"); return; }
    try {
      const res = await fetch(`${API_URL}/students/${deleteId}?username=${user.username}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      setStudents(students.filter(s => s.id !== deleteId));
      setDeleteId("");
      alert(data.message);
    } catch (err) { alert(err.message); }
  };
   // add complaint function
  const handleAddComplaint = async () => {
    if (!complaintStudentId || !complaintText) { alert("Fill all fields"); return; }
    try {
      const res = await fetch(`${API_URL}/complaints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: complaintStudentId, complaint_text: complaintText, username: user.username })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      alert(data.message);
      const student = students.find(s => s.id === complaintStudentId);
      if (student) await sendSms(student.phone, student.name, student.grade, complaintText);
      setComplaintStudentId(""); setComplaintText("");
    } catch (err) { alert(err.message); }
  };
  // update complaint function
  const handleUpdateComplaint = async () => {
    if (!updateComplaintId || !updateComplaintText) { alert("Fill all fields"); return; }
    try {
      const res = await fetch(`${API_URL}/complaints/${updateComplaintId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaint_text: updateComplaintText, username: user.username })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error");
      alert(data.message);
      const student = students.find(s => s.id === updateComplaintId);
      if (student) await sendSms(student.phone, student.name, student.grade, updateComplaintText);
      setUpdateComplaintId(""); setUpdateComplaintText("");
    } catch (err) { alert(err.message); }
  };
  // sorting function
  const [sortKey, setSortKey] = useState("id");
  const [sortAsc, setSortAsc] = useState(true);
  const sortedStudents = [...students].sort((a,b)=>{
    if(a[sortKey]<b[sortKey]) return sortAsc?-1:1;
    if(a[sortKey]>b[sortKey]) return sortAsc?1:-1;
    return 0;
  });
  // main render
  return (
    <div className="app">
      <Header />
      {view==="landing" && (
        <div style={{padding:"20px", color:"white"}}>
          <h1>Welcome to Student Portal</h1>
          <p>Please login or register to continue.</p>
          <button onClick={()=>setView("login")}>Login / Register</button>
        </div>
      )}
       // auth view 
      {view==="login" && !user && <Auth setUser={(u)=>{setUser(u); setView("home");}} />}
      {(view==="home" || view==="analytics") && user && (
        <div className="main-layout">
          <div className="sidebar">
            <h2>Menu</h2> 
            // home button
            <button onClick={()=>{setView("home"); setHomeOperation(null);}}>Home</button>
            {view==="home" && homeOperation===null && (
              <div style={{marginLeft:"10px",marginTop:"5px",display:"flex",flexDirection:"column",gap:"5px"}}>
                {user.role==="admin" && <>
                  <button onClick={()=>setHomeOperation("add")}>Add Student</button>
                  <button onClick={()=>setHomeOperation("update")}>Update Student</button>
                  <button onClick={()=>setHomeOperation("delete")}>Delete Student</button>
                  <button onClick={()=>setHomeOperation("add_complaint")}>Add Complaint</button>
                  <button onClick={()=>setHomeOperation("update_complaint")}>Update Complaint</button>
                </>}
                <button onClick={()=>setHomeOperation("view_students")}>View Students</button>
              </div>
            )}
            <button onClick={()=>setView("analytics")}>Analytics</button>
            <button onClick={()=>{setUser(null); setView("landing");}}>Logout</button>
          </div>
          <div className="content">
            {homeOperation==="add" && (
              <div>
                <h2>Add Student</h2>
                <input placeholder="ID" value={id} onChange={e=>setId(e.target.value)} />
                <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
                <input placeholder="Age" type="number" value={age} onChange={e=>setAge(e.target.value)} />
                <input placeholder="Grade" value={grade} onChange={e=>setGrade(e.target.value)} />
                <input placeholder="Class" value={className} onChange={e=>setClassName(e.target.value)} />
                <input placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} />
                <button onClick={handleAdd}>Add</button>
                <button onClick={()=>sendSms(phone,name,grade,"Welcome student added!")}>Send SMS</button>
                {smsStatus && <p>{smsStatus}</p>}
              </div>
            )}
            {homeOperation==="update" && (
              <div>
                <h2>Update Student</h2>
                <input placeholder="ID" value={updateId} onChange={e=>setUpdateId(e.target.value)} />
                <input placeholder="Name" value={updateName} onChange={e=>setUpdateName(e.target.value)} />
                <input placeholder="Age" type="number" value={updateAge} onChange={e=>setUpdateAge(e.target.value)} />
                <input placeholder="Grade" value={updateGrade} onChange={e=>setUpdateGrade(e.target.value)} />
                <input placeholder="Class" value={updateClass} onChange={e=>setUpdateClass(e.target.value)} />
                <input placeholder="Phone" value={updatePhone} onChange={e=>setUpdatePhone(e.target.value)} />
                <button onClick={handleUpdate}>Update</button>
                <button onClick={()=>sendSms(updatePhone,updateName,updateGrade,"Student updated!")}>Send SMS</button>
                {smsStatus && <p>{smsStatus}</p>}
              </div>
            )}
            {homeOperation==="delete" && (
              <div>
                <h2>Delete Student</h2>
                <input placeholder="ID" value={deleteId} onChange={e=>setDeleteId(e.target.value)} />
                <button onClick={handleDelete}>Delete</button>
              </div>
            )}
            {homeOperation==="add_complaint" && (
              <div>
                <h2>Add Complaint</h2>
                <input placeholder="Student ID" value={complaintStudentId} onChange={e=>setComplaintStudentId(e.target.value)} />
                <input placeholder="Complaint Text" value={complaintText} onChange={e=>setComplaintText(e.target.value)} />
                <button onClick={handleAddComplaint}>Add</button>
                <button onClick={()=>{
                  const student = students.find(s=>s.id===complaintStudentId);
                  if(student) sendSms(student.phone, student.name, student.grade, complaintText);
                }}>Send SMS</button>
                {smsStatus && <p>{smsStatus}</p>}
              </div>
            )}
            {homeOperation==="update_complaint" && (
              <div>
                <h2>Update Complaint</h2>
                <input placeholder="Student ID" value={updateComplaintId} onChange={e=>setUpdateComplaintId(e.target.value)} />
                <input placeholder="Complaint Text" value={updateComplaintText} onChange={e=>setUpdateComplaintText(e.target.value)} />
                <button onClick={handleUpdateComplaint}>Update</button>
                <button onClick={()=>{
                  const student = students.find(s=>s.id===updateComplaintId);
                  if(student) sendSms(student.phone, student.name, student.grade, updateComplaintText);
                }}>Send SMS</button>
                {smsStatus && <p>{smsStatus}</p>}
              </div>
            )}
            {homeOperation==="view_students" && (
              <div>
                <h2>View Students</h2>
                <input placeholder="Search by ID or Name" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
                <button onClick={handleSearch}>Search</button>
                <button onClick={clearSearch}>Clear</button>
                <table>
                  <thead>
                    <tr>
                      {["ID","Name","Age","Grade","Class","Phone","Complaints"].map(k=>(
                        <th key={k} onClick={()=>{
                          setSortKey(k.toLowerCase());
                          setSortAsc(sortKey===k.toLowerCase()?!sortAsc:true);
                        }}>{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(isSearching?searchResults:sortedStudents).map((s,i)=>(
                      <tr key={`${s.id}-${i}`}>
                        <td>{s.id}</td>
                        <td>{s.name}</td>
                        <td>{s.age}</td>
                        <td>{s.grade}</td>
                        <td>{s.class_name}</td>
                        <td>{s.phone}</td>
                        <td>{s.complaints}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{marginTop:"10px"}}>
                  <button disabled={page===0} onClick={()=>{ setPage(page-1); fetchStudents(page-1); }}>Prev</button>
                  <button disabled={!hasMore} onClick={()=>{ setPage(page+1); fetchStudents(page+1); }}>Next</button>
                </div>
              </div>
            )}
            {view==="analytics" && <Analytics students={students} />}
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}
export default App;
