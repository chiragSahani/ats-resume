import apiClient from "./client";

export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append("resume", file);
  return apiClient
    .post("/resume/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);
};

export const analyzeResume = ({ resumeText, jobDescription }) =>
  apiClient
    .post("/resume/analyze", { resumeText, jobDescription })
    .then((r) => r.data);
