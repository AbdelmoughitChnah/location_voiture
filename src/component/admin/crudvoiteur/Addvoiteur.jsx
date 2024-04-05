import React, { useState, useEffect } from "react";
import "./styleadd.css";
import { useNavigate } from "react-router-dom";

export default function Addvoiteur() {
  const cardsData = [
    {
      model: "XYZ",
      transmission: "Automatic",
      fuel: "Petrol",
      places: 5,
      image: "",
    },
  ];
  const [title, setTitle] = useState();
  const [model, setModel] = useState();
  const [transmission, setTransmission] = useState();
  const [fuel, setFuel] = useState();
  const [places, setPlaces] = useState();
  const [path, setPath] = useState();
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("user-info")) {
      navigate("/");
    }
  }, []);
  async function AddVoituer() {
    console.log(title, model, transmission, fuel, places);
    const formData = new FormData();
    formData.append('path', path);
    formData.append('title', title);
    formData.append('model', model);
    formData.append('file', fuel); 
    formData.append('places', places);
    formData.append('transmission', transmission);
    let result = await fetch('http://127.0.0.1:8000/api/addvoiteur', {
      method: 'POST',
      body: formData,
      header:{
        "Content-Type":"application/json",
        "Accept":'application/json'
    },
    });
    result = await result.json()
    localStorage.setItem('user-info',JSON.stringify(result))
    navigate('/');
  }
  
  return (
    <div>
      <>
        <div
          className="container "
          id="container"
          style={{ marginTop: "12rem" }}
        >
          <h1>Formulaire de contact</h1>
          <label htmlFor="fname">Title</label>
          <input
            type="text"
            name="firstname"
            placeholder="Title"
            onChange={(e) => setTitle(e.target.value)}
          />
          <label htmlFor="sujet">Model</label>
          <input
            type="text"
            name="sujet"
            onChange={(e) => setModel(e.target.value)}
            placeholder="Model"
          />
          <label htmlFor="emailAddress">Transmission</label>
          <input
            type="text"
            name="text"
            onChange={(e) => setTransmission(e.target.value)}
            placeholder="Transmission"
          />
          <label htmlFor="subject">fuel</label>

          <input
            type="text"
            placeholder="Fuel"
            name="text"
            onChange={(e) => setFuel(e.target.value)}
          />
          <label htmlFor="subject">Places</label>

          <input
            type="text"
            placeholder="Places"
            name="text"
            onChange={(e) => setPlaces(e.target.value)}
          />
          <label htmlFor="subject">Photo</label>

          <input
            type="file"
            name="text" // This should be removed or changed to an appropriate name
            onChange={(e) => setPath(e.target.files[0])}
          />
        </div>
        <input
          style={{ margin: "0 center" }}
          type="submit"
          onClick={AddVoituer}
        />
      </>
      {/* <div className="">
        {cardsData.map((card, index) => (
          <div className="card" key={index}>
            <img src="" className="card-img-top" alt="Car Image" />
            <div className="card-body">
              <h5 className="card-title">Model: {card.model}</h5>
              <p className="card-text">Transmission: {card.transmission}</p>
              <p className="card-text">Fuel: {card.fuel}</p>
              <p className="card-text">Places: {card.places}</p>
            </div>
          </div>
        ))}
      </div> */}
    </div>
  );
}
