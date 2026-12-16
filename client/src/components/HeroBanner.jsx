import { Link } from "react-router-dom";
import Icon from "./Icon";
import { courseGlyph, toneFor } from "./tone";
import PixelIcon from "./PixelIcon";

// Dark dashboard banner: greeting on the left, up to three pastel course cards on the right.
export default function HeroBanner({ hi, title, action, courses = [], linkFor, emptyText, cardMeta }) {
  const shown = courses ? courses.slice(0, 3) : [];
  return (
    <section className={`hero-banner${courses === null ? " solo" : ""}`}>
      <div className="hero-copy">
        {hi && <p className="hero-hi">{hi}</p>}
        <h1>{title}</h1>
        {action && (
          <Link className="btn light small" to={action.to}>
            {action.label} <Icon name="arrowUpRight" size={16} />
          </Link>
        )}
      </div>
      {courses !== null && (
        <div className="hero-cards">
          {shown.map((course, index) => {
            const tone = toneFor(course.id);
            return (
              <Link key={course.id} className={`pastel-card tone-${tone}`} to={linkFor(course)}>
                <span className="pc-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <Icon name="arrowUpRight" size={16} />
                </span>
                <PixelIcon className="pc-icon" name={courseGlyph[tone]} size={48} />
                <h3>{course.name}</h3>
                <p>{cardMeta ? cardMeta(course) : course.subject || "Kelas"}</p>
              </Link>
            );
          })}
          {shown.length === 0 && (
            <div className="pastel-card empty-slot">
              <PixelIcon name="book" size={44} />
              <h3>Belum ada kelas</h3>
              {emptyText && <p style={{ color: "#c9cbe0" }}>{emptyText}</p>}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
