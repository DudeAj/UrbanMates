"use client";
import SwaggerUI from "swagger-ui-react";
import "swagger-ui-react/swagger-ui.css";

export default function Page() {
    return <div className="px-20 py-10"><SwaggerUI url="/api/swagger" /></div>;
}