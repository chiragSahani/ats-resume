import { useMutation } from "@tanstack/react-query";
import { uploadResume, analyzeResume } from "../api/resume";

export const useResumeAnalysis = () =>
  useMutation({
    mutationFn: async ({ file, jobDescription }) => {
      const { text } = await uploadResume(file);
      const result = await analyzeResume({ resumeText: text, jobDescription });
      return result;
    },
  });
