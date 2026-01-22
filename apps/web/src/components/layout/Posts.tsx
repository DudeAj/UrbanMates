import React from "react";
import AddRoomForm from "./AddRoomForm";
import { usePostStore } from "@/store/postStore";
import AddFlat from "./AddFlat";
import PostType from "./PostType";

const Posts = () => {
  const { showForm, selectedForm } = usePostStore();

  return showForm ? (
    selectedForm?.componentKey === "AddFlat" ? (
      <AddFlat />
    ) : (
      <AddRoomForm />
    )
  ) : (
    <PostType />
  );
};

export default Posts;
