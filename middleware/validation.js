const VALID_PRIORITIES = ["low", "medium", "high"];

function validateCreate(body) {
  const errors = [];

  if (body.title === undefined || body.title === null) {
    errors.push("'title' is required");
  } else if (typeof body.title !== "string" || body.title.trim() === "") {
    errors.push("'title' must be a non-empty string");
  }

  if (body.priority !== undefined) {
    if (!VALID_PRIORITIES.includes(body.priority)) {
      errors.push(`'priority' must be one of: ${VALID_PRIORITIES.join(", ")}`);
    }
  }

  if (body.completed !== undefined && typeof body.completed !== "boolean") {
    errors.push("'completed' must be a boolean (true or false)");
  }

  if (body.due_date !== undefined && body.due_date !== null) {
    if (typeof body.due_date !== "string" || isNaN(Date.parse(body.due_date))) {
      errors.push("'due_date' must be a valid ISO-8601 date string (e.g. 2025-12-31)");
    }
  }

  return errors.length ? errors : null;
}

function validateUpdate(body) {
  const errors = [];
  const allowed = ["title", "completed", "priority", "due_date"];
  const provided = Object.keys(body).filter((k) => allowed.includes(k));

  if (provided.length === 0) {
    errors.push(
      `At least one field must be provided for update: ${allowed.join(", ")}`
    );
  }

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim() === "") {
      errors.push("'title' must be a non-empty string");
    }
  }

  if (body.priority !== undefined) {
    if (!VALID_PRIORITIES.includes(body.priority)) {
      errors.push(`'priority' must be one of: ${VALID_PRIORITIES.join(", ")}`);
    }
  }

  if (body.completed !== undefined && typeof body.completed !== "boolean") {
    errors.push("'completed' must be a boolean (true or false)");
  }

  if (body.due_date !== undefined && body.due_date !== null) {
    if (typeof body.due_date !== "string" || isNaN(Date.parse(body.due_date))) {
      errors.push("'due_date' must be a valid ISO-8601 date string");
    }
  }

  return errors.length ? errors : null;
}

module.exports = { validateCreate, validateUpdate }; 