"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import UserAvatar from "@/components/user/UserAvatar";
import styles from "./Tweet.module.css";

const MAX = 200; // same as Tweet.MaxContentLength on the server

export default function NewTweet({ onAdd }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null); // will hold the real <textarea>

  // on mount: load the saved draft and put the cursor in the tweet box.
  // (class 28 read localStorage inside useState - that breaks on the server)
  useEffect(() => {
    const draft = localStorage.getItem("draft");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only storage on mount
    if (draft) setText(draft);
    textareaRef.current.focus();
  }, []);

  // save the draft 500ms after the user STOPS typing
  useEffect(() => {
    const timerId = setTimeout(() => {
      localStorage.setItem("draft", text);
    }, 500);
    return () => clearTimeout(timerId);
  }, [text]);

  const charsLeft = MAX - text.length;
  const isEmpty = text.trim() === "";

  async function handleTweet() {
    if (isEmpty || posting) return;
    setPosting(true);
    setError("");

    try {
      await onAdd(text.trim()); // tell the parent (Feed)
      setText(""); // clear only when the save worked
    } catch (err) {
      setError(err.fieldErrors?.content ?? err.message); // keep the text so the user can try again
    } finally {
      setPosting(false);
      textareaRef.current?.focus(); // ready for the next tweet
    }
  }

  // Ctrl + Enter (Cmd + Enter on Mac) posts the tweet
  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleTweet();
    }
  }

  return (
    <>
      <div className={styles.newTweet}>
        <UserAvatar user={user} />
        <textarea
          ref={textareaRef}
          placeholder="What's happening?"
          aria-label="What's happening?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={MAX}
        />
      </div>

      <div className={styles.newTweetFooter}>
        <span
          className={`${styles.charCount} ${charsLeft < 20 ? styles.warning : ""}`}
        >
          {charsLeft}
        </span>
        <button
          type="button"
          className={styles.tweetBtnSmall}
          onClick={handleTweet}
          disabled={isEmpty || posting}
        >
          {posting ? "Posting…" : "Tweet"}
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
    </>
  );
}
