import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import MultiSelect from "../components/MultiSelect";
import NumberInput from "../components/NumberInput";
import {
  getSubjects,
  getTopicsBySubject,
  getSubTopicsByTopics,
  createTest,
  updateTest,
  getTestById,
} from "../services/api";
import { Subject, Topic, SubTopic, TestFormData } from "../types";

const defaultForm: TestFormData = {
  name: "",
  type: "chapter_wise",
  subject: "",
  topics: [],
  sub_topics: [],
  correct_marks: 5,
  wrong_marks: -1,
  unattempt_marks: 0,
  difficulty: "easy",
  total_time: 60,
  total_marks: 250,
  total_questions: 50,
  status: null,
};

const TestFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [form, setForm] = useState<TestFormData>(defaultForm);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<keyof TestFormData, string>>
  >({});

  useEffect(() => {
    getSubjects().then((r) => setSubjects(r.data.data || []));
  }, []);

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true);
      getTestById(id)
        .then((r) => {
          const t = r.data.data;
          setForm({
            name: t.name || "",
            type: t.type || "chapter_wise",
            subject:
              typeof t.subject === "object"
                ? t.subject?.id || ""
                : t.subject_id || t.subject || "",
            topics: (t.topics || []).map((x: any) =>
              typeof x === "object" ? x.id : x,
            ),
            sub_topics: (t.sub_topics || []).map((x: any) =>
              typeof x === "object" ? x.id : x,
            ),
            correct_marks: t.correct_marks ?? 5,
            wrong_marks: t.wrong_marks ?? -1,
            unattempt_marks: t.unattempt_marks ?? 0,
            difficulty: t.difficulty || "easy",
            total_time: t.total_time || 60,
            total_marks: t.total_marks || 250,
            total_questions: t.total_questions || 50,
            status: t.status || null,
          });
        })
        .catch(() => toast.error("Failed to load test"))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  useEffect(() => {
    if (form.subject) {
      console.log(form.subject, "form.subject");
      getTopicsBySubject(form.subject)
        .then((r) => {
          console.log(r.data.data, "topics by subject");
          // The API returns topics with { id, name } - perfect for your MultiSelect
          setTopics(r.data.data || []);
        })
        .catch(() => setTopics([]));
      setForm((p) => ({ ...p, topics: [], sub_topics: [] }));
    } else {
      setTopics([]);
      setSubTopics([]);
    }
  }, [form.subject]);

  useEffect(() => {
    if (form.topics.length > 0) {
      getSubTopicsByTopics(form.topics)
        .then((r) => {
          // The API returns subtopics with { id, name } - perfect for your MultiSelect
          setSubTopics(r.data.data || []);
        })
        .catch(() => {
          // fallback: single topic
          if (form.topics.length === 1) {
            import("../services/api").then(({ getSubTopicsByTopic }) =>
              getSubTopicsByTopic(form.topics[0]).then((r) =>
                setSubTopics(r.data.data || []),
              ),
            );
          } else {
            setSubTopics([]);
          }
        });
      setForm((p) => ({ ...p, sub_topics: [] }));
    } else {
      setSubTopics([]);
    }
  }, [form.topics]); // eslint-disable-line

  const set = (k: keyof TestFormData, v: any) =>
    setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: Partial<Record<keyof TestFormData, string>> = {};
    if (!form.name.trim()) e.name = "Test name is required";
    if (!form.subject) e.subject = "Subject is required";
    if (form.topics.length === 0) e.topics = "At least one topic is required";
    if (form.total_time <= 0) e.total_time = "Duration must be > 0";
    if (form.total_questions <= 0)
      e.total_questions = "Number of questions must be > 0";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async (status: string | null = null) => {
    if (!validate()) return;
    setSaving(true);
    try {
      let finalStatus = status;
      if (status === "draft") {
        finalStatus = "draft";
      }
      // When clicking Next button (status is null), use "unpublished" as default
      else if (status === null) {
        finalStatus = "unpublished";
      }
      const payload = { ...form, status: finalStatus };
      if (isEdit && id) {
        await updateTest(id, payload);
        toast.success("Test updated!");
        navigate(`/tests/${id}/questions`);
      } else {
        const res = await createTest(payload);
        const newId = res.data.data?.id;
        toast.success("Test created!");
        navigate(`/tests/${newId}/questions`);
      }
      // if (isEdit && id) {
      //   await updateTest(id, payload);
      //   toast.success("Test updated!");
      //   navigate(`/tests/${id}/questions`);
      // } else {
      //   const res = await createTest(payload);
      //   const newId = res.data.data?.id;
      //   toast.success("Test created!");
      //   navigate(`/tests/${newId}/questions`);
      // }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const typeMap: Record<string, string> = {
    chapter_wise: "Chapter Wise",
    pyq: "PYQ",
    mock_test: "Mock Test",
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading-wrapper">
          <div className="spinner" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="breadcrumb">
        <span
          style={{ color: "var(--gray-400)", cursor: "pointer" }}
          onClick={() => navigate("/tests")}
        >
          Test Creation
        </span>
        <span className="sep">/</span>
        <span>{isEdit ? "Edit Test" : "Create Test"}</span>
        <span className="sep">/</span>
        <span>{typeMap[form.type] || form.type}</span>
      </div>

      <div className="card">
        <div className="card-body">
          {/* Type Tabs */}
          <div className="tabs" style={{ marginBottom: 28 }}>
            {[
              ["chapter_wise", "Chapter Wise"],
              ["pyq", "PYQ"],
              ["mock_test", "Mock Test"],
            ].map(([val, label]) => (
              <button
                key={val}
                className={`tab-item${form.type === val ? " active" : ""}`}
                onClick={() => set("type", val)}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}
          >
            {/* Subject */}
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <select
                className="form-select"
                value={form.subject}
                onChange={(e) => set("subject", e.target.value)}
                style={errors.subject ? { borderColor: "var(--danger)" } : {}}
              >
                <option value="">Choose from Drop-down</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {errors.subject && (
                <div className="form-error">{errors.subject}</div>
              )}
            </div>

            {/* Test Name */}
            <div className="form-group">
              <label className="form-label">Name of Test *</label>
              <input
                className="form-input"
                placeholder="Enter name of Test"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                style={errors.name ? { borderColor: "var(--danger)" } : {}}
              />
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>

            {/* Topic */}
            <div className="form-group">
              <label className="form-label">Topic *</label>
              <MultiSelect
                options={topics}
                value={form.topics}
                onChange={(v) => set("topics", v)}
                placeholder="Choose from Drop-down"
                disabled={!form.subject}
              />
              {errors.topics && (
                <div className="form-error">{errors.topics}</div>
              )}
            </div>

            {/* Sub Topic */}
            <div className="form-group">
              <label className="form-label">Sub Topic</label>
              <MultiSelect
                options={subTopics}
                value={form.sub_topics}
                onChange={(v) => set("sub_topics", v)}
                placeholder="Choose from Drop-down"
                disabled={form.topics.length === 0}
              />
            </div>

            {/* Duration */}
            <div className="form-group">
              <label className="form-label">Duration (Minutes)</label>
              <input
                className="form-input"
                type="number"
                placeholder="Enter the time"
                value={form.total_time || ""}
                onChange={(e) =>
                  set("total_time", parseInt(e.target.value) || 0)
                }
                style={
                  errors.total_time ? { borderColor: "var(--danger)" } : {}
                }
              />
              {errors.total_time && (
                <div className="form-error">{errors.total_time}</div>
              )}
            </div>

            {/* Difficulty */}
            <div className="form-group">
              <label className="form-label">Test Difficulty Level</label>
              <div className="radio-group" style={{ marginTop: 8 }}>
                {["easy", "medium", "difficult"].map((d) => (
                  <label key={d} className="radio-item">
                    <input
                      type="radio"
                      name="difficulty"
                      checked={form.difficulty === d}
                      onChange={() => set("difficulty", d)}
                    />
                    <span style={{ textTransform: "capitalize" }}>{d}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Marking Scheme */}
          <div style={{ marginBottom: 24 }}>
            <label className="form-label" style={{ marginBottom: 14 }}>
              Marking Scheme:
            </label>
            <div
              style={{
                display: "flex",
                gap: 24,
                flexWrap: "wrap",
                alignItems: "flex-end",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--gray-600)",
                    marginBottom: 6,
                  }}
                >
                  Wrong Answer
                </div>
                <NumberInput
                  value={form.wrong_marks}
                  onChange={(v) => set("wrong_marks", v)}
                  min={-10}
                  max={0}
                />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--gray-600)",
                    marginBottom: 6,
                  }}
                >
                  Unattempted
                </div>
                <NumberInput
                  value={form.unattempt_marks}
                  onChange={(v) => set("unattempt_marks", v)}
                  min={-5}
                  max={5}
                />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--gray-600)",
                    marginBottom: 6,
                  }}
                >
                  Correct Answer
                </div>
                <NumberInput
                  value={form.correct_marks}
                  onChange={(v) => set("correct_marks", v)}
                  min={1}
                  max={20}
                />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--gray-600)",
                    marginBottom: 6,
                  }}
                >
                  No of Questions
                </div>
                <input
                  className="form-input"
                  type="number"
                  placeholder="Ex:250"
                  value={form.total_questions || ""}
                  onChange={(e) =>
                    set("total_questions", parseInt(e.target.value) || 0)
                  }
                  style={{
                    width: 130,
                    ...(errors.total_questions
                      ? { borderColor: "var(--danger)" }
                      : {}),
                  }}
                />
                {errors.total_questions && (
                  <div className="form-error">{errors.total_questions}</div>
                )}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--gray-500)",
                    marginBottom: 6,
                  }}
                >
                  Total Marks
                </div>
                <input
                  className="form-input"
                  type="number"
                  placeholder="Ex:250"
                  value={form.total_marks || ""}
                  onChange={(e) =>
                    set("total_marks", parseInt(e.target.value) || 0)
                  }
                  style={{ width: 130 }}
                />
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
            <button
              className="btn btn-ghost"
              onClick={() => navigate("/tests")}
            >
              Cancel
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => handleSave("draft")} // This will now send status: "draft"
              disabled={saving}
            >
              Save as Draft
            </button>
            <button
              className="btn btn-primary"
              onClick={() => handleSave(null)} // This will now send status: "unpublished"
              disabled={saving}
            >
              {saving ? "Saving..." : "Next"}
              {!saving && (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TestFormPage;
