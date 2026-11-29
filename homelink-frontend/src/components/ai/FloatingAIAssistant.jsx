import { useState } from "react";
import toast from "react-hot-toast";
import {
    FaMapMarkerAlt,
    FaPaperPlane,
    FaRobot,
    FaTimes,
} from "react-icons/fa";

import aiService from "../../services/aiService";
import "../../styles/floating-ai.css";

function FloatingAIAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [answer, setAnswer] = useState("");
    const [properties, setProperties] = useState([]);
    const [searchPerformed, setSearchPerformed] = useState(false);
    const [loading, setLoading] = useState(false);

    const askHomeLink = async (event) => {
        event.preventDefault();

        if (!message.trim()) {
            toast.error("Enter a question or property search.");
            return;
        }

        try {
            setLoading(true);
            setAnswer("");
            setProperties([]);
            setSearchPerformed(false);

            const data = await aiService.askAssistant(message.trim());
            setAnswer(data.answer || "");
            setProperties(data.properties || []);
            setSearchPerformed(Boolean(data.search_performed));
        } catch (error) {
            toast.error(error?.response?.data?.message || "AI search failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="floating-ai">
            {isOpen && (
                <section className="floating-ai-panel" aria-label="Ask AI">
                    <header className="floating-ai-header">
                        <div>
                            <span className="floating-ai-eyebrow">
                                <FaRobot /> HomeLink AI
                            </span>
                            <h2>Ask HomeLink or find a home</h2>
                        </div>
                        <button
                            type="button"
                            className="floating-ai-close"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close Ask AI"
                            title="Close"
                        >
                            <FaTimes />
                        </button>
                    </header>

                    <form className="floating-ai-form" onSubmit={askHomeLink}>
                        <label htmlFor="floating-ai-message">
                            Ask a question or describe a property
                        </label>
                        <div className="floating-ai-input-row">
                            <input
                                id="floating-ai-message"
                                type="text"
                                placeholder="How do I request a viewing?"
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                            />
                            <button
                                type="submit"
                                className="floating-ai-send"
                                disabled={loading}
                                aria-label="Ask AI"
                                title="Ask AI"
                            >
                                <FaPaperPlane />
                            </button>
                        </div>
                    </form>

                    {loading && (
                        <p className="floating-ai-status">
                            Checking HomeLink guidance and approved listings...
                        </p>
                    )}
                    {answer && <p className="floating-ai-answer">{answer}</p>}

                    {searchPerformed && properties.length === 0 && !loading && (
                        <p className="floating-ai-status">
                            Try adjusting the location, budget, or bedroom count.
                        </p>
                    )}

                    {properties.length > 0 && (
                        <div className="floating-ai-results">
                            {properties.map((property) => (
                                <a
                                    className="floating-ai-property"
                                    href={`/properties/${property.id}`}
                                    key={property.id}
                                >
                                    <div>
                                        <strong>{property.title}</strong>
                                        <span>
                                            <FaMapMarkerAlt /> {property.estate || property.county}
                                        </span>
                                    </div>
                                    <b>KSh {Number(property.price).toLocaleString()}</b>
                                </a>
                            ))}
                        </div>
                    )}
                </section>
            )}

            <button
                type="button"
                className="floating-ai-trigger"
                onClick={() => setIsOpen((open) => !open)}
                aria-expanded={isOpen}
                aria-label={isOpen ? "Close Ask AI" : "Ask AI"}
            >
                {isOpen ? <FaTimes /> : <FaRobot />}
                <span>Ask AI</span>
            </button>
        </div>
    );
}

export default FloatingAIAssistant;
