import { useQuery } from '@tanstack/react-query';
import { X, Briefcase, GraduationCap, Award, Code, FolderGit, User, Mail, Phone } from 'lucide-react';
import { resumesApi } from '@/api/resumes';

interface Props {
  resumeId: number;
  onClose: () => void;
}

export const ResumeDetail = ({ resumeId, onClose }: Props) => {
  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume', resumeId],
    queryFn: () => resumesApi.getDetail(resumeId),
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <p>Loading resume details...</p>
        </div>
      </div>
    );
  }

  if (!resume || !resume.parsed_data) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md">
          <p className="text-gray-700">Resume not ready or failed to parse.</p>
          <button
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const { parsed_data } = resume;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {parsed_data.contact?.name || 'Resume'}
            </h2>
            <p className="text-sm text-gray-500">{resume.original_filename}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Contact Info */}
          {parsed_data.contact && (parsed_data.contact.email || parsed_data.contact.phone) && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <User className="text-gray-600" size={20} />
                Contact Information
              </h3>
              <div className="text-gray-700 space-y-2">
                {parsed_data.contact.email && (
                  <p className="flex items-center gap-2">
                    <Mail size={16} className="text-gray-400" />
                    {parsed_data.contact.email}
                  </p>
                )}
                {parsed_data.contact.phone && (
                  <p className="flex items-center gap-2">
                    <Phone size={16} className="text-gray-400" />
                    {parsed_data.contact.phone}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Skills */}
          {parsed_data.skills && parsed_data.skills.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Code className="text-primary-600" size={20} />
                <h3 className="text-lg font-semibold text-gray-900">Skills</h3>
                <span className="text-sm text-gray-500">({parsed_data.skills.length})</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {parsed_data.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium"
                    title={skill.evidence || undefined}
                  >
                    {skill.normalized}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {parsed_data.experience && parsed_data.experience.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="text-purple-600" size={20} />
                <h3 className="text-lg font-semibold text-gray-900">Experience</h3>
              </div>
              <div className="space-y-4">
                {parsed_data.experience.map((exp, idx) => (
                  <div key={idx} className="border-l-2 border-purple-200 pl-4">
                    <h4 className="font-medium text-gray-900">{exp.role}</h4>
                    <p className="text-sm text-gray-600">{exp.company}</p>
                    <p className="text-sm text-gray-500">{exp.duration}</p>
                    {exp.description && (
                      <p className="text-sm text-gray-700 mt-2">{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {parsed_data.projects && parsed_data.projects.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FolderGit className="text-green-600" size={20} />
                <h3 className="text-lg font-semibold text-gray-900">Projects</h3>
              </div>
              <div className="space-y-4">
                {parsed_data.projects.map((project, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">{project.title}</h4>
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {project.technologies.map((tech, techIdx) => (
                          <span
                            key={techIdx}
                            className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                    {project.description && (
                      <p className="text-sm text-gray-600 mt-2">{project.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {parsed_data.education && parsed_data.education.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <GraduationCap className="text-blue-600" size={20} />
                <h3 className="text-lg font-semibold text-gray-900">Education</h3>
              </div>
              <div className="space-y-3">
                {parsed_data.education.map((edu, idx) => (
                  <div key={idx}>
                    <h4 className="font-medium text-gray-900">{edu.degree}</h4>
                    <p className="text-sm text-gray-600">{edu.institution}</p>
                    {edu.year && <p className="text-sm text-gray-500">{edu.year}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {parsed_data.certifications && parsed_data.certifications.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Award className="text-orange-600" size={20} />
                <h3 className="text-lg font-semibold text-gray-900">Certifications</h3>
              </div>
              <div className="space-y-2">
                {parsed_data.certifications.map((cert, idx) => (
                  <div key={idx} className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">{cert.name}</h4>
                      {cert.issuer && <p className="text-sm text-gray-600">{cert.issuer}</p>}
                    </div>
                    {cert.year && <span className="text-sm text-gray-500">{cert.year}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
