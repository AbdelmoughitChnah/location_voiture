import React from 'react'
import image1 from "../img/rent-agencepic1.jpg"
import image2 from "../img/rent-agencepic2.jpg"
import image3 from "../img/rent-agencepic3.jpg"
import image4 from "../img/rent-agencepic4.jpg"
import image5 from "../img/rent-agencepic5.jpg"
import image6 from "../img/rent-agencepic6.jpg"
export const AgencyShow = () => {
  return (
    <div className="pics-card-container">
    <div className="container ">
        <div className="row">
            <div className="col-md-4">
                <div className="card-agence-pics">
                    <img src={image1} 
                        className="card-img-top" alt="Card Image"/>
                </div>
            </div>
            <div className="col-md-4">
                <div className="card-agence-pics">
                    <img src={image2} 
                        className="card-img-top" alt="Card Image"/>
                </div>
            </div>
            <div className="col-md-4">
                <div className="card-agence-pics">
                    <img src={image3} 
                        className="card-img-top" alt="Card Image"/>
                </div>
            </div>
            <div className="col-md-4">
                <div className="card-agence-pics">
                    <img src={image4} 
                        className="card-img-top" alt="Card Image"/>
                </div>
            </div>
            <div className="col-md-4">
                <div className="card-agence-pics">
                    <img src={image5} 
                        className="card-img-top" alt="Card Image"/>
                </div>
            </div>
            <div className="col-md-3">
                <div className="card-agence-pics">
                    <img src={image6} 
                        className="card-img-top" alt="Card Image"/>
                </div>

            </div>
        </div>
        <div className="car-rental-information">
            <h2>Car Rental Traveler Information</h2>
            <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Doloribus inventore deserunt placeat
                cumque
                officiis, omnis in impedit ea, et facilis quam voluptate harum debitis temporibus ducimus?
                Corrupti
                distinctio rerum ad?
            </p>
            <button className="btn">Learn more</button>
        </div>
    </div>
</div>
  )
}
