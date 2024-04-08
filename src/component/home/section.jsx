import React, { useState } from "react";
import "./Home.css";
import { Cards } from "./Cards";
import { Footer } from "./footer";
import { Startcars } from "./Startcars";
import { AgencyShow } from "./AgencyShow";
import { toBeRequired } from "@testing-library/jest-dom/dist/matchers";

const Section = () => {
  let [choosenCar, setchoosenCar] = useState()
  let [StartPlace, setStartPlace] = useState()
  let [EndPlace, setEndPlace] = useState()
  let [Startdate, setStartDate] = useState()
  let [Enddate, setEndDate] = useState()
  let [StartTime, setStartTime] = useState()
  let [EndTime, setEndTime] = useState()
  const firstinfocheck = () => {

  }
  return (
    <div>
      <div className="jumbotron text-center ">
        <div className="">
          <div id="formx">
            <form
              action="#"
              method="post">
              <div
                class="alert alert-danger"
                id="car-select-form-msg"
                name="car"
              >
                <button
                  type="button"
                  class="close"
                  data-dismiss="alert"
                  aria-hidden="true"
                >
                  ×
                </button>
                {/*<strong>Note:</strong> Tous les champs sont obligatoires!*/}
              </div>
              <div class="form-select-car">
                <select name="car-select" id="car-select" class="form-select" onChange={(e) => setchoosenCar(e.target.value)}>
                  <option value="">Choisissez votre voiture</option>
                  <option value="CLIO 4">CLIO 4</option>
                  <option value="CLIO 5">CLIO 5</option>
                  <option value="T roc black pack">T roc black pack</option>
                  <option value="Touareg Volkswagen">Touareg Volkswagen</option>
                  <option value="Volkswagen Golf">Volkswagen Golf</option>
                  <option value="Peugeot 301">Peugeot 301</option>
                  <option value="Hyundai i20">Hyundai i20</option>
                  <option value="Accent automatique">Accent automatique</option>
                  <option value="Peugeot 208">Peugeot 208</option>
                  <option value="Dacia logan">Dacia logan</option>
                  <option value="Dacia logan automatique">Dacia logan automatique</option>
                  <option value="Dacia Lodgy">Dacia Lodgy</option>
                  <option value="Dacia duster automatique">Dacia duster automatique</option>
                </select>
                <div className="">
                  <input
                    class="form-control datepicker"
                    type="text"
                    placeholder="Place début"
                    onChange={(e) => setStartPlace(e.target.value)}
                  />

                </div>
                <input
                  class="form-control datepicker"
                  type="text"
                  placeholder="Place Fin"
                  onChange={(e) => setEndPlace(e.target.value)}
                />
                <div className="fl" >
                  <div className="q">
                    <label >Date Début</label>
                    <input
                      class="form-control datepicker"
                      placeholder="mm/jj/aaaa"
                      type="date"
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                    <label>Date Fin</label>
                    <input
                      class="form-control datepicker"
                      placeholder="mm/jj/aaaa"
                      type="date"
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                  <div className="q">
                    <label>Time Début</label>
                    <input class="form-control datepicker" type="time" placeholder="dds" onChange={(e) => setStartTime(e.target.value)} />
                    <label>Time Fin</label>
                    <input class="form-control datepicker" type="time" placeholder="dds" onChange={(e) => setEndTime(e.target.value)} />

                  </div>
                </div>
              </div>

              <input
                type="submit"
                class="submit check_ar"
                name="submit"
                value="Continuer la réservation"
                id="checkoutModalLabel"
                onClick={firstinfocheck()}
              />
            </form>
          </div>
        </div>
      </div>
      <section className="features">
        <div className="container">
          <div className="row">
            <div className="col-md-4">
              <div className="feature">
                <i className="fas fa-home"></i>

                <h3>Wide Range of Properties</h3>
                <p>
                  Explore a variety of rental properties to suit your needs.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature">
                <i className="fas fa-credit-card"></i>
                <h3>Easy Payment Options</h3>
                <p>Secure and convenient payment options available.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature">
                <i className="fas fa-user-friends"></i>
                <h3>Professional Support</h3>
                <p>Our team is here to assist you at every step.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="best-deals">
        <div className="container">
          <h2 className="text-center mb-4">
            Best Valued Deals from Top Car Rental Companies in Morocco
          </h2>
          <p className="text-center mb-4">
            In Morocco, we have tie-ups with Sixt, Alamo, Europcar, Fox, Dollar,
            National, Hertz Rent-A-Car, Advantage & many others.
          </p>
          <div className="text-center">
            <a href="#" className="btn btn-primary">
              View Deals
            </a>
          </div>
        </div>
      </section>
      <Cards />
      <section className="rent-car">
        <div className="container-rent-car">
          <div className="rent-car-background"></div>
          <div className="rent-car-img">
            <img
              src={require("../img/stylish-elegant-woman-car-salon_1157-20980.jpg")}
              style={{ height: "450px", width: "500px" }}
            />
          </div>
          <div className="rent-car-para">
            <h1>Rent the perfect car</h1>
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit.
              Recusandae architecto quidem excepturi reiciendis totam harum
              provident accusantium porro iusto accusamus, ipsam omnis assumenda
              vero, cum deleniti possimus iste corrupti reprehenderit.
            </p>
            <button className="btn rent-car-btn">Rent Now</button>
          </div>
        </div>
      </section>
      <AgencyShow />
      <Startcars />
      <Footer />
    </div>
  );
};

export default Section;
